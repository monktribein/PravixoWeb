import { query } from "../config/postgres.js";
import { ensureWorkspaceSchema } from "../utils/workspaceSchema.js";
import { formatCampaign } from "../utils/formatters.js";

const computeTierBadge = (followers, verified) => {
  const f = Number(followers || 0);
  if (f >= 500000 && verified) return "Platinum";
  if (f >= 100000) return "Gold";
  if (f >= 25000) return "Silver";
  return "Bronze";
};

const safeJson = (val, fallback) => {
  if (val === null || val === undefined) return fallback;
  if (typeof val === "object") return val;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
};

const buildCreatorSnapshot = async (creatorId) => {
  if (!creatorId) return null;
  const profRes = await query(
    "SELECT * FROM profiles WHERE id::text = $1 OR user_id::text = $1 LIMIT 1",
    [String(creatorId)]
  );
  if (profRes.rows.length === 0) return null;
  const p = profRes.rows[0];
  const resolvedCreatorId = p.id;

  const socialRes = await query(
    "SELECT * FROM social_connections WHERE profile_id = $1",
    [resolvedCreatorId]
  );
  const verifiedMap = new Map();
  for (const sc of socialRes.rows) {
    verifiedMap.set(String(sc.platform || "").toLowerCase(), sc);
  }

  const reviewRes = await query(
    "SELECT COUNT(*) as total, COALESCE(AVG(rating), 0) as avg_rating FROM reviews WHERE target_id = $1",
    [resolvedCreatorId]
  ).catch(() => ({ rows: [{ total: 0, avg_rating: 0 }] }));

  const completedRes = await query(
    "SELECT COUNT(*) as total FROM connections WHERE creator_id = $1 AND all_deliverables_completed = true",
    [resolvedCreatorId]
  ).catch(() => ({ rows: [{ total: 0 }] }));

  const platforms = [];
  const addPlatform = (name, handle, followers, urlPrefix) => {
    const cleanHandle = String(handle || "").trim();
    const sc = verifiedMap.get(name.toLowerCase());
    if (!cleanHandle && !sc) return;
    const finalHandle = cleanHandle || sc?.handle || "";
    const finalFollowers = sc?.followers ? Number(sc.followers) : Number(followers || 0);
    platforms.push({
      platform: name,
      handle: finalHandle,
      profileUrl: finalHandle.startsWith("http")
        ? finalHandle
        : `${urlPrefix}${finalHandle.replace(/^@/, "")}`,
      followers: finalFollowers || null,
      avgViews: sc?.views ? Number(sc.views) : null,
      avgReach: null,
      engagementRate: sc?.engagement_rate ? Number(sc.engagement_rate) : null,
      avgLikes: null,
      avgComments: null,
      audienceDemographics: null,
      topAudienceLocations: null,
      verified: Boolean(sc),
      sourceLabel: sc ? "Verified Connection" : "Self-Reported",
      lastUpdated: sc?.created_at || p.updated_at || p.created_at,
    });
  };

  addPlatform("Instagram", p.instagram_handle, p.instagram_followers, "https://instagram.com/");
  addPlatform("YouTube", p.youtube_handle, p.youtube_followers, "https://youtube.com/@");
  addPlatform("Facebook", p.facebook_handle, p.facebook_followers, "https://facebook.com/");
  addPlatform("LinkedIn", p.linkedin_handle, p.linkedin_followers, "https://linkedin.com/in/");
  addPlatform("X (Twitter)", p.twitter_handle, p.twitter_followers, "https://x.com/");

  const totalFollowers = platforms.reduce((sum, pl) => sum + Number(pl.followers || 0), 0);

  return {
    creatorId: p.id,
    pravixoId: p.user_id || p.id,
    fullName: p.full_name || "Creator",
    handle: p.handle || "",
    avatarUrl: p.avatar_url || "",
    location: p.location || "",
    bio: p.bio || "",
    category: p.category || "",
    tier: computeTierBadge(totalFollowers, p.verification_status === "verified"),
    verificationStatus: p.verification_status || "unverified",
    startingPrice: Number(p.starting_price || 0),
    isBarterAllowed: Boolean(p.is_barter_allowed),
    pricingPackages: safeJson(p.custom_pricing_packages, []),
    totalFollowers,
    platforms,
    avgRating: Number(Number(reviewRes.rows[0]?.avg_rating || 0).toFixed(1)),
    reviewsCount: Number(reviewRes.rows[0]?.total || 0),
    completedCollaborationsCount: Number(completedRes.rows[0]?.total || 0),
    capturedAt: new Date().toISOString(),
  };
};

const logCampaignActivity = async (campaignId, actor, actionType, description, metadata = {}) => {
  await query(
    `INSERT INTO campaign_activity_logs (campaign_id, actor_id, actor_name, actor_role, action_type, description, metadata)
     VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)`,
    [
      campaignId,
      actor?.profileId || actor?._id || null,
      actor?.fullName || "System",
      actor?.role || "system",
      actionType,
      description,
      JSON.stringify(metadata || {}),
    ]
  ).catch((err) => console.warn("[Workspace Log] warning:", err.message));
};

const notifyProfile = async (recipientId, role, title, message, link, type = "workspace") => {
  if (!recipientId) return;
  await query(
    `INSERT INTO notifications (recipient_id, recipient_role, type, title, message, link, read)
     VALUES ($1, $2, $3, $4, $5, $6, false)`,
    [recipientId, role, type, title, message, link]
  ).catch((err) => console.warn("[Workspace Notify] warning:", err.message));
};

const syncApplicationsFromConnections = async (campaignId) => {
  const connRes = await query(
    `SELECT * FROM connections WHERE campaign_id = $1`,
    [campaignId]
  );
  for (const conn of connRes.rows) {
    try {
      const snapshot = await buildCreatorSnapshot(conn.creator_id);
      if (!snapshot?.creatorId) continue;

      const resolvedCreatorId = snapshot.creatorId;
      const mappedStatus =
        conn.status === "accepted" || conn.status === "approved"
          ? "Approved"
          : conn.status === "rejected" || conn.status === "declined"
          ? "Declined"
          : "Pending";

      const existing = await query(
        `SELECT id FROM campaign_applications WHERE campaign_id = $1 AND creator_id = $2`,
        [campaignId, resolvedCreatorId]
      );
      if (existing.rows.length === 0) {
        await query(
          `INSERT INTO campaign_applications (campaign_id, creator_id, connection_id, status, pitch, proposed_rate, profile_snapshot, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8)
           ON CONFLICT (campaign_id, creator_id) DO NOTHING`,
          [
            campaignId,
            resolvedCreatorId,
            conn.id,
            mappedStatus,
            conn.pitch || "",
            Number(conn.proposed_amount || conn.brand_total || 0),
            JSON.stringify(snapshot),
            conn.created_at || new Date(),
          ]
        );
      }
    } catch (syncErr) {
      console.warn("[syncApplicationsFromConnections] skipped connection:", conn.id, syncErr.message);
    }
  }
};

const checkBrandOrAdminAccess = (campaign, user) => {
  if (!user) return false;
  if (user.role === "admin") return true;
  return String(campaign.brand_id) === String(user._id);
};

export const getCampaignWorkspace = async (req, res) => {
  try {
    await ensureWorkspaceSchema();
    const { campaignId } = req.params;

    const campRes = await query(
      `SELECT c.*, p.full_name AS brand_name, p.avatar_url AS brand_avatar
       FROM campaigns c
       LEFT JOIN profiles p ON p.id = c.brand_id
       WHERE c.id::text = $1`,
      [campaignId]
    );
    if (campRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Campaign not found." });
    }
    const campRow = campRes.rows[0];
    if (!checkBrandOrAdminAccess(campRow, req.user)) {
      return res.status(403).json({ success: false, message: "Access denied to this campaign workspace." });
    }

    await syncApplicationsFromConnections(campRow.id);

    const [appsRes, dealsRes, logsRes] = await Promise.all([
      query(
        `SELECT a.*, p.full_name, p.handle, p.avatar_url, p.location, p.category, p.bio, p.verification_status
         FROM campaign_applications a
         LEFT JOIN profiles p ON p.id = a.creator_id
         WHERE a.campaign_id = $1
         ORDER BY a.created_at DESC`,
        [campRow.id]
      ),
      query(
        `SELECT d.*, p.full_name AS creator_name, p.handle AS creator_handle, p.avatar_url AS creator_avatar
         FROM campaign_deal_allocations d
         LEFT JOIN profiles p ON p.id = d.creator_id
         WHERE d.campaign_id = $1
         ORDER BY d.updated_at DESC, d.created_at DESC`,
        [campRow.id]
      ),
      query(
        `SELECT * FROM campaign_activity_logs WHERE campaign_id = $1 ORDER BY created_at DESC LIMIT 100`,
        [campRow.id]
      ),
    ]);

    const applications = appsRes.rows.map((r) => ({
      id: r.id,
      campaignId: r.campaign_id,
      creatorId: r.creator_id,
      connectionId: r.connection_id,
      status: r.status,
      pitch: r.pitch || "",
      proposedRate: Number(r.proposed_rate || 0),
      internalNotes: r.internal_notes || "",
      rejectionReason: r.rejection_reason || "",
      shortlisted: Boolean(r.shortlisted),
      profileSnapshot: safeJson(r.profile_snapshot, {}),
      reviewedAt: r.reviewed_at,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));

    const deals = dealsRes.rows.map((d) => ({
      id: d.id,
      campaignId: d.campaign_id,
      applicationId: d.application_id,
      creatorId: d.creator_id,
      brandId: d.brand_id,
      creatorName: d.creator_name || "Creator",
      creatorHandle: d.creator_handle || "",
      creatorAvatar: d.creator_avatar || "",
      collaborationType: d.collaboration_type,
      agreedAmount: Number(d.agreed_amount || 0),
      barterProductName: d.barter_product_name || "",
      barterProductDescription: d.barter_product_description || "",
      barterProductQuantity: Number(d.barter_product_quantity || 1),
      barterProductValue: Number(d.barter_product_value || 0),
      barterDeliveryRequirements: d.barter_delivery_requirements || "",
      reelsCount: Number(d.reels_count || 0),
      postsCount: Number(d.posts_count || 0),
      storiesCount: Number(d.stories_count || 0),
      videosCount: Number(d.videos_count || 0),
      otherDeliverables: d.other_deliverables || "",
      submissionDeadline: d.submission_deadline ? Number(d.submission_deadline) : null,
      publicationDeadline: d.publication_deadline ? Number(d.publication_deadline) : null,
      usageRights: d.usage_rights || "",
      exclusivityTerms: d.exclusivity_terms || "",
      additionalInstructions: d.additional_instructions || "",
      offerStatus: d.offer_status || "Draft",
      collaborationStage: d.collaboration_stage || "Offer Sent",
      creatorCounterAmount: d.creator_counter_amount !== null ? Number(d.creator_counter_amount) : null,
      creatorCounterNote: d.creator_counter_note || "",
      offerHistory: safeJson(d.offer_history, []),
      deliverablesList: safeJson(d.deliverables_list, []),
      workMode: d.work_mode || "remote",
      paymentTiming: d.payment_timing || "after_delivery",
      timelineDetails: safeJson(d.timeline_details, {}),
      createdAt: d.created_at,
      updatedAt: d.updated_at,
    }));

    const paidDeals = deals.filter((d) => d.collaborationType === "Paid");
    const barterDeals = deals.filter((d) => d.collaborationType === "Barter");
    const totalBudget = Number(campRow.total_budget || 0);
    const allocatedBudget = paidDeals.reduce((s, d) => s + Number(d.agreedAmount || 0), 0);
    const barterValueAllocated = barterDeals.reduce(
      (s, d) => s + Number(d.barterProductValue || 0) * Math.max(1, Number(d.barterProductQuantity || 1)),
      0
    );

    const stats = {
      totalApplicants: applications.length,
      approvedCreators: applications.filter((a) => a.status === "Approved").length,
      declinedCreators: applications.filter((a) => a.status === "Declined").length,
      pendingApplications: applications.filter((a) => a.status === "Pending" || a.status === "Under Review").length,
      paidCollaborations: paidDeals.length,
      barterCollaborations: barterDeals.length,
      totalBudget,
      allocatedBudget,
      remainingBudget: totalBudget - allocatedBudget,
      barterValueAllocated,
      acceptedOffers: deals.filter((d) => d.offerStatus === "Offer Accepted").length,
      completedCollaborations: deals.filter((d) => d.collaborationStage === "Completed").length,
    };

    const campaign = {
      ...formatCampaign(campRow),
      brandName: campRow.brand_name || "Brand",
      brandAvatar: campRow.brand_avatar || "",
      objectives: campRow.objectives || "",
      targetAudience: campRow.target_audience || "",
      campaignType: campRow.campaign_type || (campRow.deliverables?.isBarterAllowed ? "Both" : "Paid"),
      creatorsRequired: Number(campRow.creators_required || campRow.deliverables?.creatorsNeeded || 0),
      applicationDeadline: campRow.application_deadline ? Number(campRow.application_deadline) : null,
      contentRequirements: campRow.content_requirements || "",
      termsConditions: campRow.terms_conditions || "",
      workspaceStatus: campRow.workspace_status || (campRow.status === "APPROVED" ? "Live" : "Draft"),
    };

    return res.json({
      success: true,
      data: {
        campaign,
        stats,
        applications,
        deals,
        logs: logsRes.rows.map((l) => ({
          id: l.id,
          actorName: l.actor_name,
          actorRole: l.actor_role,
          actionType: l.action_type,
          description: l.description,
          metadata: safeJson(l.metadata, {}),
          createdAt: l.created_at,
        })),
      },
    });
  } catch (err) {
    console.error("[Workspace] getCampaignWorkspace error:", err);
    return res.status(500).json({ success: false, message: err?.message || "Failed to load workspace." });
  }
};

export const updateWorkspaceSettings = async (req, res) => {
  try {
    await ensureWorkspaceSchema();
    const { campaignId } = req.params;
    const campRes = await query("SELECT * FROM campaigns WHERE id::text = $1", [campaignId]);
    if (campRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Campaign not found." });
    }
    const campRow = campRes.rows[0];
    if (!checkBrandOrAdminAccess(campRow, req.user)) {
      return res.status(403).json({ success: false, message: "Access denied." });
    }

    const {
      workspaceStatus,
      objectives,
      targetAudience,
      campaignType,
      creatorsRequired,
      applicationDeadline,
      contentRequirements,
      termsConditions,
    } = req.body;

    const updated = await query(
      `UPDATE campaigns SET
        workspace_status = COALESCE($1, workspace_status),
        objectives = COALESCE($2, objectives),
        target_audience = COALESCE($3, target_audience),
        campaign_type = COALESCE($4, campaign_type),
        creators_required = COALESCE($5, creators_required),
        application_deadline = COALESCE($6, application_deadline),
        content_requirements = COALESCE($7, content_requirements),
        terms_conditions = COALESCE($8, terms_conditions),
        updated_at = NOW()
      WHERE id = $9 RETURNING *`,
      [
        workspaceStatus || null,
        objectives !== undefined ? objectives : null,
        targetAudience !== undefined ? targetAudience : null,
        campaignType || null,
        creatorsRequired !== undefined ? Number(creatorsRequired) : null,
        applicationDeadline ? Number(applicationDeadline) : null,
        contentRequirements !== undefined ? contentRequirements : null,
        termsConditions !== undefined ? termsConditions : null,
        campRow.id,
      ]
    );

    if (workspaceStatus && workspaceStatus !== campRow.workspace_status) {
      await logCampaignActivity(
        campRow.id,
        req.user,
        "status_updated",
        `Campaign workspace status updated to "${workspaceStatus}".`
      );
    }

    return res.json({ success: true, data: formatCampaign(updated.rows[0]) });
  } catch (err) {
    console.error("[Workspace] updateWorkspaceSettings error:", err);
    return res.status(500).json({ success: false, message: "Failed to update workspace settings." });
  }
};

export const applyToCampaignWorkspace = async (req, res) => {
  try {
    await ensureWorkspaceSchema();
    const { campaignId } = req.params;
    const creatorId = req.user?._id;
    if (req.user?.role !== "creator") {
      return res.status(403).json({ success: false, message: "Only creator accounts can apply to campaigns." });
    }

    const campRes = await query("SELECT * FROM campaigns WHERE id::text = $1", [campaignId]);
    if (campRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Campaign not found." });
    }
    const camp = campRes.rows[0];

    const dupCheck = await query(
      `SELECT id, status FROM campaign_applications WHERE campaign_id = $1 AND creator_id = $2`,
      [camp.id, creatorId]
    );
    if (dupCheck.rows.length > 0 && dupCheck.rows[0].status !== "Withdrawn") {
      return res.status(409).json({
        success: false,
        message: "You have already applied to this campaign.",
      });
    }

    const snapshot = await buildCreatorSnapshot(creatorId);
    const { pitch, proposedRate } = req.body;

    const appRes = await query(
      `INSERT INTO campaign_applications (campaign_id, creator_id, status, pitch, proposed_rate, profile_snapshot)
       VALUES ($1, $2, 'Pending', $3, $4, $5::jsonb)
       ON CONFLICT (campaign_id, creator_id) DO UPDATE SET
         status = 'Pending',
         pitch = EXCLUDED.pitch,
         proposed_rate = EXCLUDED.proposed_rate,
         profile_snapshot = EXCLUDED.profile_snapshot,
         updated_at = NOW()
       RETURNING *`,
      [camp.id, creatorId, String(pitch || ""), Number(proposedRate || 0), JSON.stringify(snapshot || {})]
    );

    await logCampaignActivity(
      camp.id,
      req.user,
      "creator_applied",
      `${req.user.fullName} applied to "${camp.title}".`,
      { creatorId }
    );

    await notifyProfile(
      camp.brand_id,
      "brand",
      "New Campaign Application",
      `${req.user.fullName} applied to your campaign "${camp.title}".`,
      `/dashboard/brand/campaigns/${camp.id}`,
      "campaign_application"
    );

    return res.status(201).json({ success: true, data: appRes.rows[0] });
  } catch (err) {
    console.error("[Workspace] applyToCampaignWorkspace error:", err);
    return res.status(500).json({ success: false, message: "Failed to submit application." });
  }
};

export const reviewApplication = async (req, res) => {
  try {
    await ensureWorkspaceSchema();
    const { campaignId, appId } = req.params;

    const campRes = await query("SELECT * FROM campaigns WHERE id::text = $1", [campaignId]);
    if (campRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Campaign not found." });
    }
    const camp = campRes.rows[0];
    if (!checkBrandOrAdminAccess(camp, req.user)) {
      return res.status(403).json({ success: false, message: "Access denied." });
    }

    const { status, internalNotes, rejectionReason, shortlisted } = req.body;

    const appRes = await query(
      `UPDATE campaign_applications SET
        status = COALESCE($1, status),
        internal_notes = COALESCE($2, internal_notes),
        rejection_reason = COALESCE($3, rejection_reason),
        shortlisted = COALESCE($4, shortlisted),
        reviewed_at = CASE WHEN $1 IS NOT NULL THEN NOW() ELSE reviewed_at END,
        updated_at = NOW()
       WHERE id::text = $5 AND campaign_id = $6
       RETURNING *`,
      [
        status || null,
        internalNotes !== undefined ? internalNotes : null,
        rejectionReason !== undefined ? rejectionReason : null,
        shortlisted !== undefined ? Boolean(shortlisted) : null,
        appId,
        camp.id,
      ]
    );

    if (appRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Application not found." });
    }
    const app = appRes.rows[0];

    if (app.connection_id && (status === "Approved" || status === "Declined")) {
      const connStatus = status === "Approved" ? "accepted" : "rejected";
      await query(`UPDATE connections SET status = $1, updated_at = NOW() WHERE id = $2`, [
        connStatus,
        app.connection_id,
      ]).catch(() => {});
    }

    if (status) {
      const actionType =
        status === "Approved"
          ? "application_approved"
          : status === "Declined"
          ? "application_declined"
          : "status_updated";
      await logCampaignActivity(
        camp.id,
        req.user,
        actionType,
        `Application for creator marked as "${status}".`,
        { applicationId: app.id, creatorId: app.creator_id, rejectionReason }
      );

      await notifyProfile(
        app.creator_id,
        "creator",
        `Application ${status}`,
        `Your application for "${camp.title}" is now ${status}.`,
        "/dashboard/creator",
        "application_status"
      );
    }

    return res.json({ success: true, data: app });
  } catch (err) {
    console.error("[Workspace] reviewApplication error:", err);
    return res.status(500).json({ success: false, message: "Failed to update application." });
  }
};

export const upsertDealAllocation = async (req, res) => {
  try {
    await ensureWorkspaceSchema();
    const { campaignId } = req.params;

    const campRes = await query("SELECT * FROM campaigns WHERE id::text = $1", [campaignId]);
    if (campRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Campaign not found." });
    }
    const camp = campRes.rows[0];
    if (!checkBrandOrAdminAccess(camp, req.user)) {
      return res.status(403).json({ success: false, message: "Access denied." });
    }

    const {
      applicationId,
      creatorId,
      collaborationType = "Paid",
      agreedAmount = 0,
      barterProductName = "",
      barterProductDescription = "",
      barterProductQuantity = 1,
      barterProductValue = 0,
      barterDeliveryRequirements = "",
      reelsCount = 0,
      postsCount = 0,
      storiesCount = 0,
      videosCount = 0,
      otherDeliverables = "",
      submissionDeadline = null,
      publicationDeadline = null,
      usageRights = "",
      exclusivityTerms = "",
      additionalInstructions = "",
      workMode = "remote",
      paymentTiming = "after_delivery",
      timelineDetails = {},
      sendOffer = false,
    } = req.body;

    if (!creatorId) {
      return res.status(400).json({ success: false, message: "Creator ID is required." });
    }

    const existingRes = await query(
      `SELECT * FROM campaign_deal_allocations WHERE campaign_id = $1 AND creator_id = $2`,
      [camp.id, creatorId]
    );
    const existingDeal = existingRes.rows[0] || null;
    const prevHistory = existingDeal ? safeJson(existingDeal.offer_history, []) : [];

    // Check budget overflow warning
    const otherPaidRes = await query(
      `SELECT COALESCE(SUM(agreed_amount), 0) AS total
       FROM campaign_deal_allocations
       WHERE campaign_id = $1 AND creator_id <> $2 AND collaboration_type = 'Paid'`,
      [camp.id, creatorId]
    );
    const otherPaid = Number(otherPaidRes.rows[0]?.total || 0);
    const newPaid = collaborationType === "Paid" ? Number(agreedAmount || 0) : 0;
    const totalBudget = Number(camp.total_budget || 0);
    const budgetExceeded = totalBudget > 0 && otherPaid + newPaid > totalBudget;

    const nextOfferStatus = sendOffer
      ? "Offer Sent"
      : existingDeal?.offer_status || "Draft";
    const nextStage = sendOffer
      ? "Offer Sent"
      : existingDeal?.collaboration_stage || "Offer Sent";

    const historyEntry = {
      event: sendOffer ? "Offer Sent" : existingDeal ? "Offer Modified" : "Offer Created",
      collaborationType,
      agreedAmount: newPaid,
      barterProductName,
      barterProductValue: Number(barterProductValue || 0),
      workMode,
      paymentTiming,
      by: req.user.fullName,
      at: new Date().toISOString(),
    };
    const nextHistory = [...prevHistory, historyEntry];

    const dealRes = await query(
      `INSERT INTO campaign_deal_allocations (
        campaign_id, application_id, creator_id, brand_id, collaboration_type, agreed_amount,
        barter_product_name, barter_product_description, barter_product_quantity, barter_product_value,
        barter_delivery_requirements, reels_count, posts_count, stories_count, videos_count,
        other_deliverables, submission_deadline, publication_deadline, usage_rights, exclusivity_terms,
        additional_instructions, offer_status, collaboration_stage, offer_history,
        work_mode, payment_timing, timeline_details
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24::jsonb, $25, $26, $27::jsonb
      )
      ON CONFLICT (campaign_id, creator_id) DO UPDATE SET
        collaboration_type = EXCLUDED.collaboration_type,
        agreed_amount = EXCLUDED.agreed_amount,
        barter_product_name = EXCLUDED.barter_product_name,
        barter_product_description = EXCLUDED.barter_product_description,
        barter_product_quantity = EXCLUDED.barter_product_quantity,
        barter_product_value = EXCLUDED.barter_product_value,
        barter_delivery_requirements = EXCLUDED.barter_delivery_requirements,
        reels_count = EXCLUDED.reels_count,
        posts_count = EXCLUDED.posts_count,
        stories_count = EXCLUDED.stories_count,
        videos_count = EXCLUDED.videos_count,
        other_deliverables = EXCLUDED.other_deliverables,
        submission_deadline = EXCLUDED.submission_deadline,
        publication_deadline = EXCLUDED.publication_deadline,
        usage_rights = EXCLUDED.usage_rights,
        exclusivity_terms = EXCLUDED.exclusivity_terms,
        additional_instructions = EXCLUDED.additional_instructions,
        offer_status = EXCLUDED.offer_status,
        collaboration_stage = EXCLUDED.collaboration_stage,
        offer_history = EXCLUDED.offer_history,
        work_mode = EXCLUDED.work_mode,
        payment_timing = EXCLUDED.payment_timing,
        timeline_details = EXCLUDED.timeline_details,
        updated_at = NOW()
      RETURNING *`,
      [
        camp.id,
        applicationId || null,
        creatorId,
        camp.brand_id,
        collaborationType,
        newPaid,
        barterProductName,
        barterProductDescription,
        Math.max(1, Number(barterProductQuantity || 1)),
        Number(barterProductValue || 0),
        barterDeliveryRequirements,
        Number(reelsCount || 0),
        Number(postsCount || 0),
        Number(storiesCount || 0),
        Number(videosCount || 0),
        otherDeliverables,
        submissionDeadline ? Number(submissionDeadline) : null,
        publicationDeadline ? Number(publicationDeadline) : null,
        usageRights,
        exclusivityTerms,
        additionalInstructions,
        nextOfferStatus,
        nextStage,
        JSON.stringify(nextHistory),
        workMode || "remote",
        paymentTiming || "after_delivery",
        JSON.stringify(timelineDetails || {}),
      ]
    );

    await logCampaignActivity(
      camp.id,
      req.user,
      sendOffer ? "offer_sent" : existingDeal ? "offer_modified" : "offer_created",
      `${sendOffer ? "Sent" : "Saved"} ${collaborationType} deal offer (${
        collaborationType === "Paid" ? `₹${newPaid.toLocaleString()}` : barterProductName || "Barter"
      }).`,
      { creatorId, dealId: dealRes.rows[0].id }
    );

    if (sendOffer) {
      await notifyProfile(
        creatorId,
        "creator",
        "New Campaign Offer Received",
        `You received a ${collaborationType} offer for "${camp.title}". Review and respond in your dashboard.`,
        "/dashboard/creator",
        "campaign_offer"
      );
    }

    return res.json({
      success: true,
      budgetWarning: budgetExceeded
        ? `Allocated paid budget (₹${(otherPaid + newPaid).toLocaleString()}) exceeds total campaign budget (₹${totalBudget.toLocaleString()}).`
        : null,
      data: dealRes.rows[0],
    });
  } catch (err) {
    console.error("[Workspace] upsertDealAllocation error:", err);
    return res.status(500).json({ success: false, message: "Failed to save deal allocation." });
  }
};

export const getCreatorWorkspaceOffers = async (req, res) => {
  try {
    await ensureWorkspaceSchema();
    const creatorId = req.user?._id;
    if (!creatorId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const [dealsRes, appsRes] = await Promise.all([
      query(
        `SELECT d.*, c.title AS campaign_title, c.category AS campaign_category,
                p.full_name AS brand_name, p.avatar_url AS brand_avatar
         FROM campaign_deal_allocations d
         JOIN campaigns c ON c.id = d.campaign_id
         LEFT JOIN profiles p ON p.id = d.brand_id
         WHERE d.creator_id = $1 AND d.offer_status <> 'Draft'
         ORDER BY d.updated_at DESC`,
        [creatorId]
      ),
      query(
        `SELECT a.*, c.title AS campaign_title, c.category AS campaign_category, p.full_name AS brand_name
         FROM campaign_applications a
         JOIN campaigns c ON c.id = a.campaign_id
         LEFT JOIN profiles p ON p.id = c.brand_id
         WHERE a.creator_id = $1
         ORDER BY a.created_at DESC`,
        [creatorId]
      ),
    ]);

    return res.json({
      success: true,
      data: {
        offers: dealsRes.rows.map((d) => ({
          id: d.id,
          campaignId: d.campaign_id,
          campaignTitle: d.campaign_title,
          campaignCategory: d.campaign_category,
          brandName: d.brand_name || "Brand",
          brandAvatar: d.brand_avatar || "",
          collaborationType: d.collaboration_type,
          agreedAmount: Number(d.agreed_amount || 0),
          barterProductName: d.barter_product_name || "",
          barterProductDescription: d.barter_product_description || "",
          barterProductQuantity: Number(d.barter_product_quantity || 1),
          barterProductValue: Number(d.barter_product_value || 0),
          barterDeliveryRequirements: d.barter_delivery_requirements || "",
          reelsCount: Number(d.reels_count || 0),
          postsCount: Number(d.posts_count || 0),
          storiesCount: Number(d.stories_count || 0),
          videosCount: Number(d.videos_count || 0),
          otherDeliverables: d.other_deliverables || "",
          submissionDeadline: d.submission_deadline ? Number(d.submission_deadline) : null,
          publicationDeadline: d.publication_deadline ? Number(d.publication_deadline) : null,
          usageRights: d.usage_rights || "",
          exclusivityTerms: d.exclusivity_terms || "",
          additionalInstructions: d.additional_instructions || "",
          offerStatus: d.offer_status,
          collaborationStage: d.collaboration_stage,
          deliverablesList: safeJson(d.deliverables_list, []),
          offerHistory: safeJson(d.offer_history, []),
        })),
        applications: appsRes.rows.map((a) => ({
          id: a.id,
          campaignId: a.campaign_id,
          campaignTitle: a.campaign_title,
          campaignCategory: a.campaign_category,
          brandName: a.brand_name || "Brand",
          status: a.status,
          rejectionReason: a.rejection_reason || "",
          createdAt: a.created_at,
        })),
      },
    });
  } catch (err) {
    console.error("[Workspace] getCreatorWorkspaceOffers error:", err);
    return res.status(500).json({ success: false, message: "Failed to load creator offers." });
  }
};

export const respondToDealOffer = async (req, res) => {
  try {
    await ensureWorkspaceSchema();
    const { dealId } = req.params;
    const { action, counterAmount, note } = req.body;
    const creatorId = req.user?._id;

    const dealRes = await query(
      `SELECT d.*, c.title AS campaign_title FROM campaign_deal_allocations d
       JOIN campaigns c ON c.id = d.campaign_id
       WHERE d.id::text = $1`,
      [dealId]
    );
    if (dealRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Offer not found." });
    }
    const deal = dealRes.rows[0];
    if (String(deal.creator_id) !== String(creatorId)) {
      return res.status(403).json({ success: false, message: "Not authorized to respond to this offer." });
    }

    const prevHistory = safeJson(deal.offer_history, []);
    let nextStatus = deal.offer_status;
    let nextStage = deal.collaboration_stage;
    let nextDeliverables = safeJson(deal.deliverables_list, []);

    if (action === "accept") {
      nextStatus = "Offer Accepted";
      nextStage = "Offer Accepted";
      if (nextDeliverables.length === 0) {
        const pushItems = (count, type) => {
          for (let i = 1; i <= Number(count || 0); i++) {
            nextDeliverables.push({
              id: `${type.toLowerCase()}-${i}-${Date.now()}`,
              label: `${type} #${i}`,
              type,
              status: "In Progress",
              submissionUrl: "",
              publicationUrl: "",
              caption: "",
              feedback: "",
              revisionCount: 0,
            });
          }
        };
        pushItems(deal.reels_count, "Reel");
        pushItems(deal.posts_count, "Post");
        pushItems(deal.stories_count, "Story");
        pushItems(deal.videos_count, "Video");
        if (deal.other_deliverables) {
          nextDeliverables.push({
            id: `other-1-${Date.now()}`,
            label: deal.other_deliverables,
            type: "Other",
            status: "In Progress",
            submissionUrl: "",
            publicationUrl: "",
            caption: "",
            feedback: "",
            revisionCount: 0,
          });
        }
      }
    } else if (action === "decline") {
      nextStatus = "Offer Declined";
    } else if (action === "negotiate") {
      nextStatus = "Negotiating";
    } else {
      return res.status(400).json({ success: false, message: "Invalid action." });
    }

    const nextHistory = [
      ...prevHistory,
      {
        event: nextStatus,
        by: req.user.fullName,
        counterAmount: counterAmount ? Number(counterAmount) : null,
        note: note || "",
        at: new Date().toISOString(),
      },
    ];

    const updated = await query(
      `UPDATE campaign_deal_allocations SET
        offer_status = $1,
        collaboration_stage = $2,
        creator_counter_amount = COALESCE($3, creator_counter_amount),
        creator_counter_note = COALESCE($4, creator_counter_note),
        offer_history = $5::jsonb,
        deliverables_list = $6::jsonb,
        updated_at = NOW()
       WHERE id = $7 RETURNING *`,
      [
        nextStatus,
        nextStage,
        counterAmount ? Number(counterAmount) : null,
        note || null,
        JSON.stringify(nextHistory),
        JSON.stringify(nextDeliverables),
        deal.id,
      ]
    );

    const logAction =
      action === "accept" ? "offer_accepted" : action === "decline" ? "offer_declined" : "offer_modified";
    await logCampaignActivity(
      deal.campaign_id,
      req.user,
      logAction,
      `${req.user.fullName} responded: ${nextStatus}${note ? ` (${note})` : ""}.`,
      { dealId: deal.id }
    );

    await notifyProfile(
      deal.brand_id,
      "brand",
      `Offer ${nextStatus}`,
      `${req.user.fullName} marked your offer for "${deal.campaign_title}" as ${nextStatus}.`,
      `/dashboard/brand/campaigns/${deal.campaign_id}`,
      "offer_response"
    );

    return res.json({ success: true, data: updated.rows[0] });
  } catch (err) {
    console.error("[Workspace] respondToDealOffer error:", err);
    return res.status(500).json({ success: false, message: "Failed to respond to offer." });
  }
};

export const updateDealDeliverable = async (req, res) => {
  try {
    await ensureWorkspaceSchema();
    const { dealId } = req.params;
    const { deliverableId, action, submissionUrl, publicationUrl, caption, feedback, stage } = req.body;

    const dealRes = await query(
      `SELECT d.*, c.title AS campaign_title FROM campaign_deal_allocations d
       JOIN campaigns c ON c.id = d.campaign_id
       WHERE d.id::text = $1`,
      [dealId]
    );
    if (dealRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Deal not found." });
    }
    const deal = dealRes.rows[0];

    const isBrandOrAdmin = req.user.role === "admin" || String(deal.brand_id) === String(req.user._id);
    const isCreator = String(deal.creator_id) === String(req.user._id);
    if (!isBrandOrAdmin && !isCreator) {
      return res.status(403).json({ success: false, message: "Access denied." });
    }

    let list = safeJson(deal.deliverables_list, []);
    let nextStage = stage || deal.collaboration_stage;
    let logType = "status_updated";
    let logDesc = `Updated collaboration stage to ${nextStage}.`;

    if (deliverableId) {
      list = list.map((item) => {
        if (item.id !== deliverableId) return item;
        if (action === "submit" && isCreator) {
          nextStage = "Content Submitted";
          logType = "content_submitted";
          logDesc = `${req.user.fullName} submitted "${item.label}".`;
          return {
            ...item,
            status: "Content Submitted",
            submissionUrl: submissionUrl || item.submissionUrl,
            caption: caption !== undefined ? caption : item.caption,
          };
        }
        if (action === "approve" && isBrandOrAdmin) {
          logType = "content_approved";
          logDesc = `Approved "${item.label}".`;
          return { ...item, status: "Approved", feedback: feedback || item.feedback };
        }
        if (action === "request_revision" && isBrandOrAdmin) {
          nextStage = "Revision Requested";
          logType = "revision_requested";
          logDesc = `Requested revision on "${item.label}".`;
          return {
            ...item,
            status: "Revision Requested",
            feedback: feedback || "",
            revisionCount: Number(item.revisionCount || 0) + 1,
          };
        }
        if (action === "publish") {
          nextStage = "Published";
          logType = "status_updated";
          logDesc = `Recorded publication link for "${item.label}".`;
          return {
            ...item,
            status: "Published",
            publicationUrl: publicationUrl || item.publicationUrl,
          };
        }
        if (action === "complete" && isBrandOrAdmin) {
          logType = "collaboration_completed";
          logDesc = `Marked "${item.label}" as Completed.`;
          return { ...item, status: "Completed" };
        }
        return item;
      });

      if (list.length > 0 && list.every((d) => d.status === "Completed")) {
        nextStage = "Completed";
      } else if (list.length > 0 && list.every((d) => d.status === "Approved" || d.status === "Published" || d.status === "Completed")) {
        if (action === "approve") nextStage = "Approved";
      }
    } else if (stage && isBrandOrAdmin) {
      if (stage === "Completed") logType = "collaboration_completed";
    }

    const updated = await query(
      `UPDATE campaign_deal_allocations SET
        deliverables_list = $1::jsonb,
        collaboration_stage = $2,
        updated_at = NOW()
       WHERE id = $3 RETURNING *`,
      [JSON.stringify(list), nextStage, deal.id]
    );

    await logCampaignActivity(deal.campaign_id, req.user, logType, logDesc, { dealId: deal.id });

    const targetId = isCreator ? deal.brand_id : deal.creator_id;
    const targetRole = isCreator ? "brand" : "creator";
    await notifyProfile(
      targetId,
      targetRole,
      `Campaign Update: ${deal.campaign_title}`,
      logDesc,
      isCreator ? `/dashboard/brand/campaigns/${deal.campaign_id}` : "/dashboard/creator",
      "deliverable_update"
    );

    return res.json({ success: true, data: updated.rows[0] });
  } catch (err) {
    console.error("[Workspace] updateDealDeliverable error:", err);
    return res.status(500).json({ success: false, message: "Failed to update deliverable." });
  }
};

export const exportCampaignReportCsv = async (req, res) => {
  try {
    await ensureWorkspaceSchema();
    const { campaignId } = req.params;

    const campRes = await query("SELECT * FROM campaigns WHERE id::text = $1", [campaignId]);
    if (campRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Campaign not found." });
    }
    const camp = campRes.rows[0];
    if (!checkBrandOrAdminAccess(camp, req.user)) {
      return res.status(403).json({ success: false, message: "Access denied." });
    }

    await syncApplicationsFromConnections(camp.id);

    const [appsRes, dealsRes] = await Promise.all([
      query(`SELECT * FROM campaign_applications WHERE campaign_id = $1 ORDER BY created_at DESC`, [camp.id]),
      query(`SELECT * FROM campaign_deal_allocations WHERE campaign_id = $1`, [camp.id]),
    ]);
    const dealByCreator = new Map();
    for (const d of dealsRes.rows) dealByCreator.set(String(d.creator_id), d);

    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const headers = [
      "Campaign",
      "Campaign Status",
      "Creator Name",
      "Creator Handle",
      "Niche",
      "Location",
      "Followers",
      "Application Status",
      "Collaboration Type",
      "Agreed Amount (INR)",
      "Barter Product",
      "Barter Value (INR)",
      "Offer Status",
      "Collaboration Stage",
      "Published Links",
      "Rejection Reason",
    ];

    const lines = [headers.map(esc).join(",")];
    for (const app of appsRes.rows) {
      const snap = safeJson(app.profile_snapshot, {});
      const deal = dealByCreator.get(String(app.creator_id));
      const delivs = deal ? safeJson(deal.deliverables_list, []) : [];
      const pubLinks = delivs.map((d) => d.publicationUrl || d.submissionUrl).filter(Boolean).join(" | ");

      lines.push(
        [
          camp.title,
          camp.workspace_status || camp.status,
          snap.fullName || "",
          snap.handle || "",
          snap.category || "",
          snap.location || "",
          snap.totalFollowers || 0,
          app.status,
          deal?.collaboration_type || "",
          deal?.agreed_amount || 0,
          deal?.barter_product_name || "",
          deal?.barter_product_value || 0,
          deal?.offer_status || "",
          deal?.collaboration_stage || "",
          pubLinks,
          app.rejection_reason || "",
        ]
          .map(esc)
          .join(",")
      );
    }

    const csv = "\uFEFF" + lines.join("\n");
    const safeName = String(camp.title || "campaign-report").replace(/[^a-z0-9-_]+/gi, "-").toLowerCase();
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${safeName}-report.csv"`);
    return res.send(csv);
  } catch (err) {
    console.error("[Workspace] exportCampaignReportCsv error:", err);
    return res.status(500).json({ success: false, message: "Failed to export CSV report." });
  }
};

export const getAdminWorkspaceOverview = async (req, res) => {
  try {
    await ensureWorkspaceSchema();
    if (req.user?.role !== "admin") {
      return res.status(403).json({ success: false, message: "Admin access required." });
    }

    const campsRes = await query(
      `SELECT c.*, p.full_name AS brand_name,
        (SELECT COUNT(*) FROM campaign_applications a WHERE a.campaign_id = c.id) AS total_applicants,
        (SELECT COUNT(*) FROM campaign_applications a WHERE a.campaign_id = c.id AND a.status = 'Approved') AS approved_applicants,
        (SELECT COUNT(*) FROM campaign_deal_allocations d WHERE d.campaign_id = c.id AND d.collaboration_type = 'Paid') AS paid_deals,
        (SELECT COUNT(*) FROM campaign_deal_allocations d WHERE d.campaign_id = c.id AND d.collaboration_type = 'Barter') AS barter_deals,
        (SELECT COALESCE(SUM(d.agreed_amount), 0) FROM campaign_deal_allocations d WHERE d.campaign_id = c.id AND d.collaboration_type = 'Paid') AS allocated_budget,
        (SELECT COUNT(*) FROM campaign_deal_allocations d WHERE d.campaign_id = c.id AND d.collaboration_stage = 'Completed') AS completed_collabs
       FROM campaigns c
       LEFT JOIN profiles p ON p.id = c.brand_id
       ORDER BY c.created_at DESC`
    );

    return res.json({
      success: true,
      data: campsRes.rows.map((r) => ({
        ...formatCampaign(r),
        brandName: r.brand_name || "Brand",
        workspaceStatus: r.workspace_status || (r.status === "APPROVED" ? "Live" : "Draft"),
        totalApplicants: Number(r.total_applicants || 0),
        approvedApplicants: Number(r.approved_applicants || 0),
        paidDeals: Number(r.paid_deals || 0),
        barterDeals: Number(r.barter_deals || 0),
        allocatedBudget: Number(r.allocated_budget || 0),
        completedCollabs: Number(r.completed_collabs || 0),
      })),
    });
  } catch (err) {
    console.error("[Workspace] getAdminWorkspaceOverview error:", err);
    return res.status(500).json({ success: false, message: "Failed to load admin workspace overview." });
  }
};
