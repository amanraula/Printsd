const path = require("path");
const multer = require("multer");

const allowedExtensions = new Set([".pdf", ".jpg", ".jpeg", ".png", ".ppt", ".pptx", ".doc", ".docx"]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, path.join(__dirname, "..", "..", "uploads")),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024, files: 6 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowedExtensions.has(ext)) return cb(new Error("Unsupported file type"));
    cb(null, true);
  }
});

module.exports = upload;
