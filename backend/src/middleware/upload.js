import multer from "multer";
import path from "path";
import fs from "fs";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../config/cloudinary.js";

const isCloudinaryConfigured =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_CLOUD_NAME !== "your_cloud_name" &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_KEY !== "your_api_key" &&
  process.env.CLOUDINARY_API_SECRET &&
  process.env.CLOUDINARY_API_SECRET !== "your_api_secret";

let storage;

if (isCloudinaryConfigured) {
  storage = new CloudinaryStorage({
    cloudinary,
    params: async (req, file) => {
      const isSvg =
        file.mimetype === "image/svg+xml" ||
        path.extname(file.originalname || "").toLowerCase() === ".svg";
      if (isSvg) {
        const base = path
          .basename(file.originalname || "banner", ".svg")
          .replace(/[^a-zA-Z0-9_-]/g, "_");
        return {
          folder: "pravixo/uploads",
          resource_type: "raw",
          public_id: `${Date.now()}-${base}.svg`,
        };
      }
      return {
        folder: "pravixo/uploads",
        resource_type: "auto",
        allowed_formats: ["jpg", "jpeg", "png", "webp", "pdf", "mp4", "mov", "avi", "mkv", "webm"],
      };
    },
  });
} else {
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
      cb(null, uniqueName);
    },
  });
}

const upload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB for videos/images/deliverables
  },
});

export default upload;