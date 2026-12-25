import { query } from "../config/postgres.js";

let tableEnsured = false;

const DEFAULTS = {
  creator: {
    role: "creator",
    enabled: true,
    badge: "Creator Hub",
    title: "Turn Your Content Into Escrow-Protected Brand Deals",
    subtitle: "Browse verified brand briefs, negotiate directly, and get paid within 24h of approval.",
    details:
      "• Apply to open brand campaigns matching your niche\n• Review exact net payout (-20% transparent fee) before accepting\n• Work safely under Pravixo Escrow with up to 2 structured revisions",
    imageUrl: "/creator-home-banner.png",
    ctaLabel: "Explore Open Campaigns",
    ctaUrl: "/dashboard/creator?tab=campaigns",
  },
  brand: {
    role: "brand",
    enabled: true,
    badge: "Brand Studio",
    title: "Launch Campaigns & Hire Verified Creators in Minutes",
    subtitle: "Discover vetted creators, lock deliverables in chat, and release payment only when you approve.",
    details:
      "• Post a campaign brief or invite creators directly from your shortlist\n• Negotiate rates, deliverables & timelines with built-in agreements\n• Funds stay protected in Pravixo Escrow until final content approval",
    imageUrl: "/brand-home-banner.png",
    ctaLabel: "Browse Verified Creators",
    ctaUrl: "/browse?role=creator",
  },
};

async function ensureRoleBannersTable() {
  if (tableEnsured) return;
  await query(`
    CREATE TABLE IF NOT EXISTS home_role_banners (
      role TEXT PRIMARY KEY,
      enabled BOOLEAN NOT NULL DEFAULT true,
      badge TEXT NOT NULL DEFAULT '',
      title TEXT NOT NULL DEFAULT '',
      subtitle TEXT NOT NULL DEFAULT '',
      details TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      cta_label TEXT NOT NULL DEFAULT '',
      cta_url TEXT NOT NULL DEFAULT '',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  tableEnsured = true;
}

function formatBanner(row, role) {
  const def = DEFAULTS[role] || DEFAULTS.creator;
  if (!row) return def;
  return {
    role: row.role,
    enabled: Boolean(row.enabled),
    badge: row.badge || def.badge,
    title: row.title || def.title,
    subtitle: row.subtitle || def.subtitle,
    details: row.details || def.details,
    imageUrl: row.image_url || "",
    ctaLabel: row.cta_label || def.ctaLabel,
    ctaUrl: row.cta_url || def.ctaUrl,
    updatedAt: row.updated_at,
  };
}

export const getRoleBanners = async (req, res) => {
  try {
    await ensureRoleBannersTable();
    const { rows } = await query(`SELECT * FROM home_role_banners;`);
    const byRole = {
      creator: DEFAULTS.creator,
      brand: DEFAULTS.brand,
    };
    for (const row of rows) {
      if (row.role === "creator" || row.role === "brand") {
        byRole[row.role] = formatBanner(row, row.role);
      }
    }
    res.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    return res.status(200).json({ success: true, data: byRole });
  } catch (error) {
    console.error("Get role banners error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch role banners.",
    });
  }
};

export const updateRoleBanner = async (req, res) => {
  try {
    await ensureRoleBannersTable();
    const role = String(req.params.role || "").toLowerCase();
    if (role !== "creator" && role !== "brand") {
      return res.status(400).json({
        success: false,
        message: "Role must be 'creator' or 'brand'.",
      });
    }

    const def = DEFAULTS[role];
    const body = req.body || {};

    let uploadedUrl = "";
    if (req.file) {
      uploadedUrl = req.file.path?.startsWith("http")
        ? req.file.path
        : `/uploads/${req.file.filename}`;
    }

    const enabled =
      body.enabled === undefined
        ? true
        : body.enabled === true || body.enabled === "true";
    const badge = String(body.badge ?? def.badge).trim();
    const title = String(body.title ?? def.title).trim();
    const subtitle = String(body.subtitle ?? def.subtitle).trim();
    const details = String(body.details ?? def.details).trim();
    const imageUrl = uploadedUrl || String(body.imageUrl ?? "").trim();
    const ctaLabel = String(body.ctaLabel ?? def.ctaLabel).trim();
    const ctaUrl = String(body.ctaUrl ?? def.ctaUrl).trim();

    const { rows } = await query(
      `
      INSERT INTO home_role_banners (
        role, enabled, badge, title, subtitle, details, image_url, cta_label, cta_url, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())
      ON CONFLICT (role) DO UPDATE SET
        enabled = EXCLUDED.enabled,
        badge = EXCLUDED.badge,
        title = EXCLUDED.title,
        subtitle = EXCLUDED.subtitle,
        details = EXCLUDED.details,
        image_url = EXCLUDED.image_url,
        cta_label = EXCLUDED.cta_label,
        cta_url = EXCLUDED.cta_url,
        updated_at = NOW()
      RETURNING *;
      `,
      [role, enabled, badge, title, subtitle, details, imageUrl, ctaLabel, ctaUrl]
    );

    return res.status(200).json({
      success: true,
      data: formatBanner(rows[0], role),
    });
  } catch (error) {
    console.error("Update role banner error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update role banner.",
    });
  }
};
