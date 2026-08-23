const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Admin = require("../models/Admin");

function signToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d"
  });
}

function readToken(req) {
  const header = req.headers.authorization || "";
  if (header.startsWith("Bearer ")) return header.slice(7);
  return req.cookies?.token;
}

async function requireUser(req, res, next) {
  try {
    const token = readToken(req);
    if (!token) return res.status(401).json({ message: "Authentication required" });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.role !== "user") return res.status(403).json({ message: "User access required" });
    const user = await User.findById(payload.id);
    if (!user) return res.status(401).json({ message: "Invalid user session" });
    req.user = user;
    next();
  } catch (_error) {
    res.status(401).json({ message: "Invalid or expired token" });
  }
}

async function requireAdmin(req, res, next) {
  try {
    const token = readToken(req);
    if (!token) return res.status(401).json({ message: "Authentication required" });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.role !== "admin") return res.status(403).json({ message: "Admin access required" });
    const admin = await Admin.findById(payload.id);
    if (!admin) return res.status(401).json({ message: "Invalid admin session" });
    req.admin = admin;
    next();
  } catch (_error) {
    res.status(401).json({ message: "Invalid or expired token" });
  }
}

module.exports = { signToken, requireUser, requireAdmin };
