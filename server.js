require("dotenv").config();
const express=require("express");
const path=require("path");
const helmet=require("helmet");
const cors=require("cors");
const rateLimit=require("express-rate-limit");
const bcrypt=require("bcryptjs");
const jwt=require("jsonwebtoken");
const {Pool}=require("pg");
const app=express();
const pool=new Pool({connectionString:process.env.DATABASE_URL,ssl:process.env.DB_SSL==="true"?{rejectUnauthorized:false}:undefined});
app.use(helmet({contentSecurityPolicy:false}));
app.use(cors({origin:process.env.CLIENT_ORIGIN||false}));
app.use(express.json({limit:"100kb"}));
app.use("/api",rateLimit({windowMs:15*60*1000,max:200,standardHeaders:true,legacyHeaders:false}));
app.use(express.static(path.join(__dirname,"..")));
const allowedRoles=["customer","restaurant","delivery"];
const asyncRoute=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
function auth(req,res,next){const h=req.headers.authorization||"";const token=h.startsWith("Bearer ")?h.slice(7):null;if(!token)return res.status(401).json({error:"Authentication required"});try{req.user=jwt.verify(token,process.env.JWT_SECRET);next();}catch{return res.status(401).json({error:"Invalid or expired token"});}}
function permit(...roles){return (req,res,next)=>roles.includes(req.user.role)?next():res.status(403).json({error:"Insufficient permissions"});}
app.get("/api/health",(req,res)=>res.json({status:"ok",service:"Goldplate API"}));
app.post("/api/auth/register",asyncRoute(async(req,res)=>{
 const {name,email,password,role="customer"}=req.body||{};
 if(!name||!email||!password||password.length<8||!allowedRoles.includes(role))return res.status(400).json({error:"Provide name, valid email, password (8+ characters) and an allowed role."});
 const normalized=email.trim().toLowerCase();
 const hash=await bcrypt.hash(password,12);
 try{const result=await pool.query("INSERT INTO users(name,email,password_hash,role) VALUES($1,$2,$3,$4) RETURNING id,name,email,role,created_at",[name.trim(),normalized,hash,role]);res.status(201).json({user:result.rows[0]});}
 catch(e){if(e.code==="23505")return res.status(409).json({error:"Email already registered"});throw e;}
}));
app.post("/api/auth/login",asyncRoute(async(req,res)=>{
 const {email,password}=req.body||{};if(!email||!password)return res.status(400).json({error:"Email and password are required"});
 const result=await pool.query("SELECT id,name,email,password_hash,role,status FROM users WHERE email=$1",[email.trim().toLowerCase()]);
 const user=result.rows[0];if(!user||!(await bcrypt.compare(password,user.password_hash)))return res.status(401).json({error:"Invalid email or password"});
 if(user.status!=="active")return res.status(403).json({error:"Account is not active"});
 const token=jwt.sign({sub:user.id,role:user.role},process.env.JWT_SECRET,{expiresIn:"8h"});
 res.json({token,user:{id:user.id,name:user.name,email:user.email,role:user.role}});
}));
app.get("/api/me",auth,asyncRoute(async(req,res)=>{const r=await pool.query("SELECT id,name,email,role,status,created_at FROM users WHERE id=$1",[req.user.sub]);if(!r.rowCount)return res.status(404).json({error:"User not found"});res.json({user:r.rows[0]});}));
app.get("/api/restaurants",asyncRoute(async(req,res)=>{const r=await pool.query("SELECT id,name,description,address,city,status FROM restaurants WHERE status='approved' ORDER BY name LIMIT 100");res.json({restaurants:r.rows});}));
app.get("/api/menu",asyncRoute(async(req,res)=>{const r=await pool.query("SELECT p.id,p.restaurant_id,r.name AS restaurant,p.name,p.description,p.category,p.price_ngn,p.image_url,p.is_available FROM products p JOIN restaurants r ON r.id=p.restaurant_id WHERE p.is_available=true AND r.status='approved' ORDER BY p.created_at DESC LIMIT 200");res.json({products:r.rows});}));
app.post("/api/restaurants",auth,permit("restaurant"),asyncRoute(async(req,res)=>{
 const {name,description,address,city="Kano"}=req.body||{};if(!name||!address)return res.status(400).json({error:"Restaurant name and address are required"});
 const r=await pool.query("INSERT INTO restaurants(owner_id,name,description,address,city) VALUES($1,$2,$3,$4,$5) RETURNING *",[req.user.sub,name,description||"",address,city]);res.status(201).json({restaurant:r.rows[0],message:"Application submitted for administrator review"});
}));
app.post("/api/orders",auth,permit("customer"),asyncRoute(async(req,res)=>{
 const {restaurantId,items,deliveryAddress}=req.body||{};if(!restaurantId||!Array.isArray(items)||!items.length||!deliveryAddress)return res.status(400).json({error:"Restaurant, items and delivery address are required"});
 const client=await pool.connect();try{await client.query("BEGIN");
 const rr=await client.query("SELECT id FROM restaurants WHERE id=$1 AND status='approved'",[restaurantId]);if(!rr.rowCount){await client.query("ROLLBACK");return res.status(400).json({error:"Restaurant is not available"});}
 let subtotal=0;const valid=[];
 for(const item of items){const p=await client.query("SELECT id,name,price_ngn FROM products WHERE id=$1 AND restaurant_id=$2 AND is_available=true",[item.productId,restaurantId]);const qty=Number(item.quantity);if(!p.rowCount||!Number.isInteger(qty)||qty<1||qty>20)throw new Error("Invalid product or quantity");subtotal+=Number(p.rows[0].price_ngn)*qty;valid.push({...p.rows[0],quantity:qty});}
 const order=await client.query("INSERT INTO orders(customer_id,restaurant_id,delivery_address,subtotal_ngn,total_ngn,status) VALUES($1,$2,$3,$4,$4,'pending') RETURNING id,status,total_ngn",[req.user.sub,restaurantId,deliveryAddress,subtotal]);
 for(const item of valid)await client.query("INSERT INTO order_items(order_id,product_id,product_name,quantity,unit_price_ngn) VALUES($1,$2,$3,$4,$5)",[order.rows[0].id,item.id,item.name,item.quantity,item.price_ngn]);
 await client.query("COMMIT");res.status(201).json({order:order.rows[0]});
 }catch(e){await client.query("ROLLBACK");throw e;}finally{client.release();}
}));
app.get("/api/orders",auth,asyncRoute(async(req,res)=>{let sql,args=[];if(req.user.role==="customer"){sql="SELECT * FROM orders WHERE customer_id=$1 ORDER BY created_at DESC";args=[req.user.sub];}else if(req.user.role==="restaurant"){sql="SELECT o.* FROM orders o JOIN restaurants r ON r.id=o.restaurant_id WHERE r.owner_id=$1 ORDER BY o.created_at DESC";args=[req.user.sub];}else if(req.user.role==="admin"){sql="SELECT * FROM orders ORDER BY created_at DESC LIMIT 200";}else{return res.status(403).json({error:"Not permitted"});}const r=await pool.query(sql,args);res.json({orders:r.rows});}));
app.use((err,req,res,next)=>{console.error(err);res.status(500).json({error:"Server error. Check server logs."});});
const port=Number(process.env.PORT)||3000;
app.listen(port,()=>console.log(`Goldplate server listening on http://localhost:${port}`));
app.get("/", (req,res) => {
  res.sendFile(require("path").join(__dirname, "index.html"));
});
app.use(require("express").static(__dirname));
app.get("/style.css", (req,res) => {
  res.sendFile(require("path").join(__dirname, "style.css"));
});
app.get("/scripts.js", (req,res) => {
  res.sendFile(require("path").join(__dirname, "scripts.js"));
});
module.exports = app;
app.use(express.json());
const transactionsRoutes = require("./routes/transactions");
app.use("/api", transactionsRoutes);
