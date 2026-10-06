import { Router } from "express";
import multer from "multer";
import path from "node:path";
import crypto from "node:crypto";
import { HttpError } from "../lib.js";
import { requireAuth, h } from "../middleware.js";

const r = Router();
r.use(requireAuth);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, path.resolve("uploads"));
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const unique = crypto.randomBytes(12).toString("hex");
    cb(null, `${Date.now()}-${unique}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB absolute max (for video)
  },
  fileFilter: (_req, file, cb) => {
    const allowed = [
      // Images
      "image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml",
      // Videos
      "video/mp4", "video/webm", "video/quicktime",
      // Docs
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-powerpoint",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/zip",
      "text/plain",
      "text/markdown",
    ];
    if (allowed.includes(file.mimetype) || file.originalname.match(/\.(jpg|jpeg|png|webp|gif|mp4|webm|pdf|docx?|pptx?|xlsx?|zip|txt|md)$/i)) {
      cb(null, true);
    } else {
      cb(new HttpError(400, `Unsupported file type: ${file.mimetype}`));
    }
  },
});

function detectKind(mime: string, ext: string): "image" | "gif" | "video" | "file" {
  if (mime === "image/gif" || ext === ".gif") return "gif";
  if (mime.startsWith("image/")) return "image";
  if (mime.startsWith("video/")) return "video";
  return "file";
}

r.post("/uploads", upload.array("files", 6), h(async (req, res) => {
  const files = (req.files as Express.Multer.File[]) || [];
  if (!files.length && req.file) {
    files.push(req.file);
  }
  if (!files.length) {
    throw new HttpError(400, "No files uploaded");
  }

  const uploaded = files.map((f) => {
    const ext = path.extname(f.originalname).toLowerCase();
    const kind = detectKind(f.mimetype, ext);
    return {
      url: `/uploads/${f.filename}`,
      name: f.originalname,
      mime: f.mimetype,
      size: f.size,
      kind,
    };
  });

  res.json({ files: uploaded });
}));

export default r;
