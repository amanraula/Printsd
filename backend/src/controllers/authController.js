const bcrypt = require("bcryptjs");
const validator = require("validator");
const User = require("../models/User");
const Admin = require("../models/Admin");
const { sendOtp, verifyOtp } = require("../services/otpService");
const { signToken } = require("../middleware/auth");

async function requestOtp(req, res) {
  const { phoneNumber } = req.body;
  if (!phoneNumber || !validator.isMobilePhone(String(phoneNumber), "any")) {
    return res.status(400).json({ message: "Enter a valid phone number" });
  }
  await sendOtp(phoneNumber);
  res.json({ message: "OTP sent", prototypeOtp: "1234" });
}

async function verifyUserOtp(req, res) {
  const { phoneNumber, otp } = req.body;
  if (!verifyOtp(phoneNumber, otp)) return res.status(400).json({ message: "Invalid OTP" });
  const user = await User.findOneAndUpdate(
    { phoneNumber },
    { $setOnInsert: { phoneNumber } },
    { new: true, upsert: true }
  );
  const token = signToken({ id: user._id, role: "user" });
  res.json({ token, user: { id: user._id, phoneNumber: user.phoneNumber } });
}

async function adminLogin(req, res) {
  const { email, password } = req.body;
  const admin = await Admin.findOne({ email: String(email || "").toLowerCase() });
  if (!admin) return res.status(401).json({ message: "Invalid credentials" });
  const valid = await bcrypt.compare(password || "", admin.passwordHash);
  if (!valid) return res.status(401).json({ message: "Invalid credentials" });
  const token = signToken({ id: admin._id, role: "admin" });
  res.json({ token, admin: { id: admin._id, email: admin.email, role: admin.role } });
}

module.exports = { requestOtp, verifyUserOtp, adminLogin };
