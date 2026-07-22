const path = require("path");
const multer = require("multer");
const env = require("../config/env");

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, path.resolve(env.uploadDir)),
  filename: (_req, file, cb) => {
    const safeName = `${Date.now()}-${file.originalname.replace(/\s+/g, "-")}`;
    cb(null, safeName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }
});

module.exports = upload;
