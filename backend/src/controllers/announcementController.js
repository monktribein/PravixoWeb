import { query } from "../config/postgres.js";

let tableEnsured = false;

async function ensureAnnouncementTable() {
  if (tableEnsured) return;
  await query(`
    CREATE TABLE IF NOT EXISTS site_announcements (
      id SERIAL PRIMARY KEY,
      enabled BOOLEAN NOT NULL DEFAULT false,
      title TEXT NOT NULL DEFAULT 'Announcement',
      message TEXT NOT NULL DEFAULT '',
      link_url TEXT NOT NULL DEFAULT '',
      link_text TEXT NOT NULL DEFAULT '',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  tableEnsured = true;
}

function formatAnnouncement(row) {
  if (!row) {
    return {
      enabled: false,
      title: "Announcement",
      message: "",
      linkUrl: "",
      linkText: "",
      updatedAt: null,
    };
  }
  return {
    id: row.id,
    enabled: Boolean(row.enabled),
    title: row.title || "Announcement",
    message: row.message || "",
    linkUrl: row.link_url || "",
    linkText: row.link_text || "",
    updatedAt: row.updated_at,
  };
}

export const getAnnouncement = async (req, res) => {
  try {
    await ensureAnnouncementTable();
    const { rows } = await query(
      `SELECT * FROM site_announcements ORDER BY id ASC LIMIT 1;`
    );
    res.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    return res.status(200).json({
      success: true,
      data: formatAnnouncement(rows[0]),
    });
  } catch (error) {
    console.error("Get announcement error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch announcement.",
    });
  }
};

export const updateAnnouncement = async (req, res) => {
  try {
    await ensureAnnouncementTable();
    const {
      enabled = false,
      title = "Announcement",
      message = "",
      linkUrl = "",
      linkText = "",
    } = req.body || {};

    if (Boolean(enabled) && !String(message).trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter announcement details before turning it on.",
      });
    }

    const existing = await query(
      `SELECT id FROM site_announcements ORDER BY id ASC LIMIT 1;`
    );

    let row;
    if (existing.rows.length === 0) {
      const ins = await query(
        `
        INSERT INTO site_announcements (enabled, title, message, link_url, link_text, updated_at)
        VALUES ($1, $2, $3, $4, $5, NOW())
        RETURNING *;
        `,
        [
          Boolean(enabled),
          String(title || "Announcement").trim(),
          String(message || "").trim(),
          String(linkUrl || "").trim(),
          String(linkText || "").trim(),
        ]
      );
      row = ins.rows[0];
    } else {
      const upd = await query(
        `
        UPDATE site_announcements SET
          enabled = $1,
          title = $2,
          message = $3,
          link_url = $4,
          link_text = $5,
          updated_at = NOW()
        WHERE id = $6
        RETURNING *;
        `,
        [
          Boolean(enabled),
          String(title || "Announcement").trim(),
          String(message || "").trim(),
          String(linkUrl || "").trim(),
          String(linkText || "").trim(),
          existing.rows[0].id,
        ]
      );
      row = upd.rows[0];
    }

    return res.status(200).json({
      success: true,
      data: formatAnnouncement(row),
    });
  } catch (error) {
    console.error("Update announcement error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update announcement.",
    });
  }
};
