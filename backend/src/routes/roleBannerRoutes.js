import express from "express";
import upload from "../middleware/upload.js";
import { adminProtect } from "../middleware/auth.js";
import {
  getRoleBanners,
  updateRoleBanner,
} from "../controllers/roleBannerController.js";

const router = express.Router();

router.get("/", getRoleBanners);
router.put("/:role", adminProtect, upload.single("image"), updateRoleBanner);

export default router;
