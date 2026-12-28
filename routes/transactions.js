// ===== PAYMENT ACCOUNTS - Any Bank / Wallet / Dollar =====
const payFile = path.join(__dirname, "../data/paymentAccounts.json");
function readPay() {
  if (!fs.existsSync(payFile)) return [];
  return JSON.parse(fs.readFileSync(payFile, "utf8") || "[]");
}
function savePay(data) { fs.writeFileSync(payFile, JSON.stringify(data, null, 2)); }

// ADD a bank / wallet / dollar account
router.post("/payment-accounts", (req, res) => {
  const { restaurantName, accountName, bankName, accountNumber, type, currency, country } = req.body;
  // type: bank, opay, moniepoint, palmpay, wallet, dollar, wise, paypal
  // currency: NGN, USD, EUR, GBP
  // bankName: GTB, Access, FirstBank, Opay, Palmpay, Moniepoint, Zenith, Kuda, Wise, PayPal, etc.
  if (!restaurantName || !accountName || !accountNumber) return res.json({ error: "Fill all fields" });
  const data = readPay();
  const acc = { id: Date.now(), restaurantName, accountName, bankName, accountNumber, type: type || "bank", currency: currency || "NGN", country: country || "Nigeria", createdAt: new Date() };
  data.push(acc);
  savePay(data);
  res.json({ success: true, account: acc });
});

// GET accounts for a restaurant - Customer chooses where to pay
router.get("/payment-accounts/:restaurant", (req, res) => {
  const data = readPay().filter(a => a.restaurantName.toLowerCase() === req.params.restaurant.toLowerCase());
  res.json(data);
});

// GET ALL accounts - For Dashboard
router.get("/payment-accounts", (req, res) => {
  res.json(readPay());
});

// DELETE account
router.delete("/payment-accounts/:id", (req, res) => {
  let data = readPay().filter(a => a.id != req.params.id);
  savePay(data);
  res.json({ success: true });
});
