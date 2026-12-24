import express from "express";
import { adminProtect } from "../middleware/auth.js";
import {
  getAnnouncement,
  updateAnnouncement,
} from "../controllers/announcementController.js";

const router = express.Router();

router.get("/", getAnnouncement);
router.put("/", adminProtect, updateAnnouncement);

export default router;
