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
      "• Apply to open brand campaigns matching your niche\n• Review exact net payout (10% 1st / 15% 2nd / 20% 3rd+ tiered fee) before accepting\n• Work safely under Pravixo Escrow with up to 2 structured revisions",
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
      slides JSONB NOT NULL DEFAULT '[]'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await query(
    `ALTER TABLE home_role_banners ADD COLUMN IF NOT EXISTS slides JSONB NOT NULL DEFAULT '[]'::jsonb;`
  ).catch(() => {});
  tableEnsured = true;
}

function normalizeSlide(s, def) {
  return {
    badge: String(s?.badge ?? def.badge ?? "").trim(),
    title: String(s?.title ?? def.title ?? "").trim(),
    subtitle: String(s?.subtitle ?? def.subtitle ?? "").trim(),
    details: String(s?.details ?? def.details ?? "").trim(),
    imageUrl: String(s?.imageUrl ?? s?.image_url ?? "").trim(),
    ctaLabel: String(s?.ctaLabel ?? s?.cta_label ?? def.ctaLabel ?? "").trim(),
    ctaUrl: String(s?.ctaUrl ?? s?.cta_url ?? def.ctaUrl ?? "").trim(),
  };
}

function formatBanner(row, role) {
  const def = DEFAULTS[role] || DEFAULTS.creator;
  if (!row) {
    return {
      ...def,
      slides: [normalizeSlide(def, def)],
    };
  }
  const baseSlide = {
    badge: row.badge || def.badge,
    title: row.title || def.title,
    subtitle: row.subtitle || def.subtitle,
    details: row.details || def.details,
    imageUrl: row.image_url || "",
    ctaLabel: row.cta_label || def.ctaLabel,
    ctaUrl: row.cta_url || def.ctaUrl,
  };
  let parsedSlides = [];
  if (Array.isArray(row.slides) && row.slides.length > 0) {
    parsedSlides = row.slides.map((s) => normalizeSlide(s, def));
  } else {
    parsedSlides = [baseSlide];
  }
  return {
    role: row.role,
    enabled: Boolean(row.enabled),
    ...parsedSlides[0],
    slides: parsedSlides,
    updatedAt: row.updated_at,
  };
}

export const getRoleBanners = async (req, res) => {
  try {
    await ensureRoleBannersTable();
    const { rows } = await query(`SELECT * FROM home_role_banners;`);
    const byRole = {
      creator: formatBanner(null, "creator"),
      brand: formatBanner(null, "brand"),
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

    let slidesArray = [];
    if (body.slides) {
      try {
        const raw = typeof body.slides === "string" ? JSON.parse(body.slides) : body.slides;
        if (Array.isArray(raw) && raw.length > 0) {
          slidesArray = raw.map((s) => normalizeSlide(s, def));
        }
      } catch {
        slidesArray = [];
      }
    }

    if (slidesArray.length === 0) {
      slidesArray = [
        normalizeSlide(
          {
            badge: body.badge ?? def.badge,
            title: body.title ?? def.title,
            subtitle: body.subtitle ?? def.subtitle,
            details: body.details ?? def.details,
            imageUrl: uploadedUrl || String(body.imageUrl ?? "").trim(),
            ctaLabel: body.ctaLabel ?? def.ctaLabel,
            ctaUrl: body.ctaUrl ?? def.ctaUrl,
          },
          def
        ),
      ];
    } else if (uploadedUrl) {
      const idx = Math.max(
        0,
        Math.min(slidesArray.length - 1, Number(body.slideIndex) || 0)
      );
      slidesArray[idx] = { ...slidesArray[idx], imageUrl: uploadedUrl };
    }

    const primary = slidesArray[0];

    const { rows } = await query(
      `
      INSERT INTO home_role_banners (
        role, enabled, badge, title, subtitle, details, image_url, cta_label, cta_url, slides, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, NOW())
      ON CONFLICT (role) DO UPDATE SET
        enabled = EXCLUDED.enabled,
        badge = EXCLUDED.badge,
        title = EXCLUDED.title,
        subtitle = EXCLUDED.subtitle,
        details = EXCLUDED.details,
        image_url = EXCLUDED.image_url,
        cta_label = EXCLUDED.cta_label,
        cta_url = EXCLUDED.cta_url,
        slides = EXCLUDED.slides,
        updated_at = NOW()
      RETURNING *;
      `,
      [
        role,
        enabled,
        primary.badge,
        primary.title,
        primary.subtitle,
        primary.details,
        primary.imageUrl,
        primary.ctaLabel,
        primary.ctaUrl,
        JSON.stringify(slidesArray),
      ]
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
