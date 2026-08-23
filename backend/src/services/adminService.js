const bcrypt = require("bcryptjs");
const Admin = require("../models/Admin");

async function ensureAdmin() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required in backend/.env");
  }

  const normalizedEmail = email.toLowerCase();
  const existing = await Admin.findOne({ email: normalizedEmail });

  if (existing) {
    const isPasswordMatch = await bcrypt.compare(password, existing.passwordHash);
    if (!isPasswordMatch) {
      existing.passwordHash = await bcrypt.hash(password, 12);
      await existing.save();
    }
    return existing;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  return Admin.create({ email: normalizedEmail, passwordHash, role: "admin" });
}

module.exports = { ensureAdmin };
