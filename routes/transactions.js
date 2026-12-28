const express = require("express");
const fs = require("fs");
const path = require("path");
const router = express.Router();

let memoryData = [];
const file = path.join(__dirname, "../data/transactions.json");
function readData() {
  try { if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, "utf8") || "[]"); } catch(e) {}
  return memoryData;
}
function saveData(data) {
  memoryData = data;
  try { fs.writeFileSync(file, JSON.stringify(data, null, 2)); } catch(e) {}
}

let memoryPay = [];
const payFile = path.join(__dirname, "../data/paymentAccounts.json");
function readPay() {
  try { if (fs.existsSync(payFile)) return JSON.parse(fs.readFileSync(payFile, "utf8") || "[]"); } catch(e) {}
  return memoryPay;
}
function savePay(data) {
  memoryPay = data;
  try { fs.writeFileSync(payFile, JSON.stringify(data, null, 2)); } catch(e) {}
}

// SIGN UP - Create Account
router.post("/auth/signup", (req,res) => {
  const { name, email, phone, password, type } = req.body;
  const data = readData();
  if (data.find(u => u.email === email && u.kind === "user")) return res.json({ error: "User already exists" });
  const user = { id: Date.now(), kind: "user", name, email, phone, password, type: type || "customer", createdAt: new Date() };
  data.push(user); saveData(data);
  res.json({ success: true, user: { id: user.id, name, email, type: user.type } });
});

// SIGN IN - Confirm Login
router.post("/auth/signin", (req,res) => {
  const { email, password } = req.body;
  const data = readData();
  const user = data.find(u => u.kind === "user" && u.email === email && u.password === password);
  if (!user) return res.json({ error: "Wrong email or password" });
  res.json({ success: true, user: { id: user.id, name: user.name, email: user.email, type: user.type } });
});

// PAYMENT ACCOUNTS
router.post("/payment-accounts", (req,res) => {
  const { restaurantName, accountName, bankName, accountNumber, type, currency } = req.body;
  const data = readPay();
  const acc = { id: Date.now(), restaurantName, accountName, bankName, accountNumber, type: type || "bank", currency: currency || "NGN" };
  data.push(acc); savePay(data);
  res.json({ success: true, account: acc });
});
router.get("/payment-accounts", (req,res) => res.json(readPay()));
router.get("/payment-accounts/:restaurant", (req,res) => res.json(readPay().filter(a => a.restaurantName.toLowerCase() === req.params.restaurant.toLowerCase())));
router.delete("/payment-accounts/:id", (req,res) => { savePay(readPay().filter(a => a.id != req.params.id)); res.json({ success: true }); });

// TRANSACTIONS
router.post("/transactions", (req,res) => {
  const { customerName, restaurantName, items, total, deliveryFee, paymentMethod } = req.body;
  const data = readData();
  const txn = { id: "TXN-"+Date.now(), kind: "transaction", customerName, restaurantName, items, total, deliveryFee, paymentMethod, status: "pending", createdAt: new Date() };
  data.push(txn); saveData(data);
  res.json({ success: true, transaction: txn });
});
router.get("/transactions", (req,res) => res.json(readData().filter(d => d.kind === "transaction")));

module.exports = router;
