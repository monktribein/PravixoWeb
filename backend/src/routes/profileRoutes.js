import express from "express";

import {
  listProfiles,
  getByUserId,
  getById,
  getByHandle,
  createProfile,
  updateProfile,
  uploadAvatar,
  deleteAvatar,
  uploadCover,
  deleteCover,
  uploadKycDocuments,
  unsubscribeEmailNotifications,
  toggleEmailNotifications,
  exportMediaKitPdf,
} from "../controllers/profileController.js";

import {
  submitVerification,
  submitBrandVerification,
} from "../controllers/profileVerificationController.js";

import upload from "../middleware/upload.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Ensure logged-in user owns the profile being modified (or is admin)
const requireProfileOwnerOrAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: "Not authorized." });
  }
  if (req.user.role === "admin") return next();
  const paramId = String(req.params.id || "");
  if (
    paramId === String(req.user.profileId || "") ||
    paramId === String(req.user._id || "") ||
    paramId === String(req.user.userId || "")
  ) {
    return next();
  }
  return res.status(403).json({
    success: false,
    message: "Forbidden: You can only edit your own profile.",
  });
};

router.get("/unsubscribe", unsubscribeEmailNotifications);
router.post("/unsubscribe", unsubscribeEmailNotifications);
router.patch("/email-notifications", protect, toggleEmailNotifications);
router.get("/", listProfiles);
router.get("/user/:userId", getByUserId);
router.get("/handle/:handle/pdf", exportMediaKitPdf);
router.get("/handle/:handle", getByHandle);
router.get("/:id", getById);

router.post("/", protect, createProfile);
router.put("/:id", protect, requireProfileOwnerOrAdmin, updateProfile);
router.patch("/:id", protect, requireProfileOwnerOrAdmin, updateProfile);

// Avatar upload & delete
router.post("/:id/avatar", protect, requireProfileOwnerOrAdmin, upload.single("image"), uploadAvatar);
router.delete("/:id/avatar", protect, requireProfileOwnerOrAdmin, deleteAvatar);

// Cover photo upload & delete
router.post("/:id/cover", protect, requireProfileOwnerOrAdmin, upload.single("image"), uploadCover);
router.delete("/:id/cover", protect, requireProfileOwnerOrAdmin, deleteCover);

// KYC documents upload (multipart)
router.post(
  "/:id/kyc-documents",
  protect,
  requireProfileOwnerOrAdmin,
  upload.fields([
    { name: "aadhar", maxCount: 1 },
    { name: "pan", maxCount: 1 },
    { name: "gstCertificate", maxCount: 1 },
  ]),
  uploadKycDocuments
);

router.post("/verification", protect, submitVerification);

router.post("/brand-verification", protect, submitBrandVerification);

export default router;