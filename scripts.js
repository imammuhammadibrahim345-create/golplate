const products=[
 {id:1,name:"Jollof rice & chicken",restaurant:"Savanna Kitchen",category:"Rice & meals",price:4500,emoji:"🍛",desc:"Smoky party-style rice with grilled chicken."},
 {id:2,name:"Tuwo shinkafa & miyan kuka",restaurant:"Arewa Pot",category:"Traditional",price:3500,emoji:"🥘",desc:"Northern Nigerian classic, freshly prepared."},
 {id:3,name:"Grilled chicken",restaurant:"Firewood Grill",category:"Grills",price:6000,emoji:"🍗",desc:"Seasoned chicken with house pepper sauce."},
 {id:4,name:"Fried rice combo",restaurant:"Savanna Kitchen",category:"Rice & meals",price:5000,emoji:"🍚",desc:"Fried rice, plantain and protein."},
 {id:5,name:"Beef suya",restaurant:"Firewood Grill",category:"Grills",price:3000,emoji:"🥩",desc:"Spiced grilled beef, made to order."},
 {id:6,name:"Chicken burger",restaurant:"City Bites",category:"Fast food",price:4200,emoji:"🍔",desc:"Chicken burger with crisp vegetables."}
];
let cart=[];
const naira=n=>"₦"+n.toLocaleString("en-NG");
function renderProducts(list=products){const grid=document.getElementById("foodGrid");grid.innerHTML=list.length?list.map(p=>`<article class="food-card"><div class="food-image">${p.emoji}</div><div class="food-info"><h3>${p.name}</h3><p>${p.restaurant} · ${p.desc}</p><div class="food-bottom"><span class="price">${naira(p.price)}</span><button class="add-btn" data-add="${p.id}">+ Add</button></div></div></article>`).join(""):`<p class="muted">No matching food found. Try another search.</p>`;grid.querySelectorAll("[data-add]").forEach(b=>b.addEventListener("click",()=>addToCart(Number(b.dataset.add))));}
function addToCart(id){const p=products.find(x=>x.id===id);const found=cart.find(x=>x.id===id);if(found)found.qty++;else cart.push({...p,qty:1});updateCart();}
function updateCart(){const count=cart.reduce((s,x)=>s+x.qty,0),total=cart.reduce((s,x)=>s+x.price*x.qty,0);document.getElementById("cartCount").textContent=count;document.getElementById("cartTotal").textContent=naira(total);document.getElementById("cartBar").classList.toggle("visible",count>0);}
function search(){const term=document.getElementById("searchInput").value.toLowerCase();const cat=document.getElementById("categoryFilter").value;renderProducts(products.filter(p=>(!cat||p.category===cat)&&(`${p.name} ${p.restaurant} ${p.category}`.toLowerCase().includes(term))));}
document.getElementById("searchBtn").addEventListener("click",search);document.getElementById("searchInput").addEventListener("input",search);document.getElementById("categoryFilter").addEventListener("change",search);
document.querySelectorAll(".chip").forEach(c=>c.addEventListener("click",()=>{document.querySelectorAll(".chip").forEach(x=>x.classList.remove("active"));c.classList.add("active");document.getElementById("categoryFilter").value=c.dataset.category;search();}));
const roles={
 customer:{title:"Customer dashboard",metrics:[["Active orders","2"],["Completed orders","14"],["Saved addresses","2"]],panel:"Your recent activity",rows:[["Order #GP1024 · Savanna Kitchen","Preparing"],["Order #GP1019 · Arewa Pot","Delivered"],["Account profile","Up to date"]]},
 restaurant:{title:"Restaurant dashboard",metrics:[["New orders","8"],["Today's sales","₦86,500"],["Menu items","24"]],panel:"Restaurant operations",rows:[["New order #GP1024","Awaiting acceptance"],["Jollof rice","Available"],["Weekly menu review","Action needed"]]},
 delivery:{title:"Delivery dashboard",metrics:[["Available jobs","5"],["Deliveries today","7"],["Estimated earnings","₦8,400"]],panel:"Delivery tasks",rows:[["Pickup · Savanna Kitchen","Ready for pickup"],["Drop-off · Nassarawa","Assigned"],["Profile verification","Pending"]]},
 finance:{title:"Finance dashboard",metrics:[["Gross order value","₦320,000"],["Marketplace fees","₦32,000"],["Pending settlements","₦48,000"]],panel:"Finance activity",rows:[["Restaurant settlement batch","Review required"],["Payment #PAY210","Verified demo"],["Refund request #RF08","Under review"]]},
 support:{title:"Customer support dashboard",metrics:[["Open tickets","12"],["Resolved today","18"],["Response target","Under 1 hour"]],panel:"Support queue",rows:[["Ticket #CS018 · Late delivery","Open"],["Ticket #CS017 · Menu question","Assigned"],["Ticket #CS016 · Refund query","Pending"]]},
 admin:{title:"Administrator dashboard",metrics:[["Registered customers","1,240"],["Restaurant partners","38"],["Orders today","126"]],panel:"Marketplace overview",rows:[["New restaurant application","Needs review"],["Delivery agent verification","3 pending"],["Platform health","Demo status"]]}
};
function showRole(role){const r=roles[role];document.getElementById("dashTitle").textContent=r.title;document.getElementById("metricGrid").innerHTML=r.metrics.map(m=>`<div class="metric"><small>${m[0]}</small><strong>${m[1]}</strong></div>`).join("");document.getElementById("panelTitle").textContent=r.panel;document.getElementById("panelContent").innerHTML=r.rows.map(x=>`<div class="activity"><span>${x[0]}</span><span>${x[1]}</span></div>`).join("");document.querySelectorAll(".role-link").forEach(b=>b.classList.toggle("selected",b.dataset.role===role));}
document.querySelectorAll(".role-link").forEach(b=>b.addEventListener("click",()=>showRole(b.dataset.role)));
const modal=document.getElementById("authModal");function openModal(role){modal.classList.remove("hidden");if(role){document.getElementById("accountRole").value=role;}document.getElementById("authMessage").textContent="Demo form: configure the API and database to create real accounts.";}
document.getElementById("loginOpen").addEventListener("click",()=>openModal());document.getElementById("registerOpen").addEventListener("click",()=>openModal("customer"));document.getElementById("partnerOpen").addEventListener("click",()=>openModal("restaurant"));document.getElementById("modalClose").addEventListener("click",()=>modal.classList.add("hidden"));modal.addEventListener("click",e=>{if(e.target===modal)modal.classList.add("hidden");});
document.getElementById("authForm").addEventListener("submit",async e=>{e.preventDefault();const msg=document.getElementById("authMessage");const payload={name:document.getElementById("fullName").value,email:document.getElementById("email").value,password:document.getElementById("password").value,role:document.getElementById("accountRole").value};try{const res=await fetch("/api/auth/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});const data=await res.json();if(!res.ok)throw new Error(data.error||"Registration failed");msg.textContent="Account created. You can now log in."; }catch(err){msg.textContent=err.message==="Failed to fetch"?"API is not available. Start the backend and configure PostgreSQL.":err.message;}});
document.getElementById("checkoutBtn").addEventListener("click",()=>{const lines=cart.map(x=>`${x.qty} × ${x.name}: ${naira(x.qty*x.price)}`).join("\n");alert("ORDER SUMMARY\n\n"+lines+"\n\nFood subtotal: "+naira(cart.reduce((s,x)=>s+x.qty*x.price,0))+"\n\nCheckout API and delivery fee calculation must be configured before taking live orders.");});
document.getElementById("year").textContent=new Date().getFullYear();renderProducts();showRole("customer");
if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("/service-worker.js").catch(()=>{}));}
// ADMIN - Change this password to YOUR secret password
const ADMIN_PASSWORD = "goldplate123";

function adminLogin() {
  const pass = document.getElementById("adminPass").value;
  if (pass === ADMIN_PASSWORD) {
    document.getElementById("adminPanel").style.display = "block";
    alert("Welcome Admin!");
    loadAllBanks();
  } else {
    alert("Wrong password");
  }
}

async function adminAddBank() {
  const body = {
    restaurantName: document.getElementById("adminResName").value,
    bankName: document.getElementById("adminBankName").value,
    accountName: document.getElementById("adminAccName").value,
    accountNumber: document.getElementById("adminAccNumber").value,
    currency: document.getElementById("adminCurrency").value,
    type: document.getElementById("adminType").value
  };
  const res = await fetch("/api/payment-accounts", { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify(body) });
  const data = await res.json();
  if (data.success) { alert("Bank Added for " + body.restaurantName); loadAllBanks(); }
  else alert(data.error);
}

async function loadAllBanks() {
  const res = await fetch("/api/payment-accounts");
  const banks = await res.json();
  document.getElementById("allBanksList").innerHTML = banks.map(b => `
    <div style="border:1px solid #ccc;padding:8px;margin:5px;border-radius:8px">
      <b>${b.restaurantName}</b> - ${b.bankName} (${b.currency})<br>
      ${b.accountName} - ${b.accountNumber}<br>
      <button onclick="deleteBank(${b.id})">Delete</button>
    </div>
  `).join("") || "No banks yet";
}

async function deleteBank(id) {
  if (!confirm("Delete this bank?")) return;
  await fetch("/api/payment-accounts/" + id, { method: "DELETE" });
  loadAllBanks();
}
