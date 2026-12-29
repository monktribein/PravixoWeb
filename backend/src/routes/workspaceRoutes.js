import express from "express";
import { protect } from "../middleware/auth.js";
import {
  getCampaignWorkspace,
  updateWorkspaceSettings,
  applyToCampaignWorkspace,
  reviewApplication,
  upsertDealAllocation,
  getCreatorWorkspaceOffers,
  respondToDealOffer,
  updateDealDeliverable,
  exportCampaignReportCsv,
  getAdminWorkspaceOverview,
} from "../controllers/workspaceController.js";

const router = express.Router();

// Admin platform-wide campaign workspace monitor
router.get("/admin/overview", protect, getAdminWorkspaceOverview);

// Creator personal offers & applications
router.get("/creator/my-offers", protect, getCreatorWorkspaceOffers);
router.post("/creator/offers/:dealId/respond", protect, respondToDealOffer);

// Shared deliverables tracking (creator submit/publish & brand review/approve/revision/complete)
router.post("/deals/:dealId/deliverables", protect, updateDealDeliverable);

// Brand Campaign Workspace endpoints
router.get("/:campaignId", protect, getCampaignWorkspace);
router.patch("/:campaignId/settings", protect, updateWorkspaceSettings);
router.post("/:campaignId/apply", protect, applyToCampaignWorkspace);
router.patch("/:campaignId/applications/:appId", protect, reviewApplication);
router.post("/:campaignId/deals", protect, upsertDealAllocation);
router.get("/:campaignId/export", protect, exportCampaignReportCsv);

export default router;
