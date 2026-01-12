import express from "express";
import fetch from "node-fetch";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

// 🔐 TOKEN ENV SE AAYEGA (SAFE)
const BOT_TOKEN = process.env.BOT_TOKEN;

const OTP_STORE = {};

function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

app.post("/request-otp", async (req, res) => {
  const { telegramId } = req.body;
  if (!telegramId) return res.status(400).json({ success: false });

  const otp = generateOtp();
  OTP_STORE[telegramId] = {
    otp,
    expiry: Date.now() + 5 * 60 * 1000
  };

  await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: telegramId,
      text: `🔐 Your OTP is: ${otp}\nValid for 5 minutes`
    })
  });

  res.json({ success: true });
});

app.post("/verify-otp", (req, res) => {
  const { telegramId, otp } = req.body;
  const record = OTP_STORE[telegramId];

  if (!record) return res.json({ success: false });
  if (Date.now() > record.expiry) return res.json({ success: false, reason: "expired" });
  if (record.otp !== otp) return res.json({ success: false, reason: "invalid" });

  delete OTP_STORE[telegramId];
  res.json({ success: true });
});

app.listen(3000, () => console.log("✅ Backend running on port 3000"));