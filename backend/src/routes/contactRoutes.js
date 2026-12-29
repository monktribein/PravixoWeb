import express from "express";
import { query } from "../config/postgres.js";
import { formatContactInquiry } from "../utils/formatters.js";

const router = express.Router();

let chatColumnReady = false;
const ensureChatColumn = async () => {
  if (chatColumnReady) return;
  await query(`ALTER TABLE contact_inquiries ADD COLUMN IF NOT EXISTS chat_messages JSONB DEFAULT '[]'::jsonb;`);
  chatColumnReady = true;
};

// Public: Assistant Live Support Chat - Send message (goes to Admin Inquiries)
router.post("/assistant/message", async (req, res) => {
  try {
    await ensureChatColumn();
    const { inquiryId, name, email, role, message } = req.body;
    const cleanMsg = String(message || "").trim();
    if (!cleanMsg) {
      return res.status(400).json({ success: false, message: "Message is required." });
    }

    const nowIso = new Date().toISOString();

    if (inquiryId) {
      const existing = await query(
        `SELECT * FROM contact_inquiries WHERE id::text = $1`,
        [String(inquiryId).trim()]
      );
      if (existing.rows.length > 0) {
        const row = existing.rows[0];
        const prevMsgs = Array.isArray(row.chat_messages)
          ? row.chat_messages
          : typeof row.chat_messages === "string"
          ? JSON.parse(row.chat_messages || "[]")
          : [];
        const nextMsgs = [...prevMsgs, { sender: "user", text: cleanMsg, at: nowIso }];
        const updated = await query(
          `UPDATE contact_inquiries SET chat_messages = $1::jsonb, message = $2, status = 'unread', updated_at = NOW() WHERE id::text = $3 RETURNING *`,
          [JSON.stringify(nextMsgs), cleanMsg, String(inquiryId).trim()]
        );
        return res.json({
          success: true,
          data: {
            inquiryId: updated.rows[0].id,
            status: updated.rows[0].status,
            messages: nextMsgs,
          },
        });
      }
    }

    const senderName = String(name || "Guest User").trim();
    const senderEmail = String(email || "guest@pravixo.com").trim().toLowerCase();
    const subjectLabel = role
      ? `Assistant Live Chat (${role === "brand" ? "Brand" : "Creator"})`
      : "Assistant Live Chat";

    const initialMessages = [
      { sender: "user", text: cleanMsg, at: nowIso },
      {
        sender: "bot",
        text: "Thanks for reaching out! Our Admin team has received your message and will reply here shortly.",
        at: new Date(Date.now() + 100).toISOString(),
      },
    ];

    const { rows } = await query(
      `INSERT INTO contact_inquiries (name, email, subject, message, status, chat_messages)
       VALUES ($1, $2, $3, $4, 'unread', $5::jsonb)
       RETURNING *;`,
      [senderName, senderEmail, subjectLabel, cleanMsg, JSON.stringify(initialMessages)]
    );

    return res.status(201).json({
      success: true,
      data: {
        inquiryId: rows[0].id,
        status: rows[0].status,
        messages: initialMessages,
      },
    });
  } catch (error) {
    console.error("Assistant chat send error:", error);
    return res.status(500).json({ success: false, message: "Failed to send message." });
  }
});

// Public: Poll Assistant chat thread for Admin replies
router.get("/assistant/:id", async (req, res) => {
  try {
    await ensureChatColumn();
    const { id } = req.params;
    const { rows } = await query(
      `SELECT id, status, chat_messages FROM contact_inquiries WHERE id::text = $1`,
      [String(id || "").trim()]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Chat not found." });
    }
    const row = rows[0];
    const msgs = Array.isArray(row.chat_messages)
      ? row.chat_messages
      : typeof row.chat_messages === "string"
      ? JSON.parse(row.chat_messages || "[]")
      : [];
    return res.json({
      success: true,
      data: {
        inquiryId: row.id,
        status: row.status,
        messages: msgs,
      },
    });
  } catch (error) {
    console.error("Assistant chat fetch error:", error);
    return res.status(500).json({ success: false, message: "Failed to load chat." });
  }
});

// Admin: Send live reply to Assistant chat
router.post("/admin/:id/reply", async (req, res) => {
  try {
    await ensureChatColumn();
    const { id } = req.params;
    const cleanReply = String(req.body?.message || "").trim();
    if (!cleanReply) {
      return res.status(400).json({ success: false, message: "Reply message is required." });
    }
    const existing = await query(`SELECT * FROM contact_inquiries WHERE id::text = $1`, [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Inquiry not found." });
    }
    const row = existing.rows[0];
    const prevMsgs = Array.isArray(row.chat_messages)
      ? row.chat_messages
      : typeof row.chat_messages === "string"
      ? JSON.parse(row.chat_messages || "[]")
      : [];
    const nextMsgs = [
      ...prevMsgs,
      { sender: "admin", text: cleanReply, at: new Date().toISOString() },
    ];
    const { rows } = await query(
      `UPDATE contact_inquiries SET chat_messages = $1::jsonb, status = 'in_progress', updated_at = NOW() WHERE id::text = $2 RETURNING *;`,
      [JSON.stringify(nextMsgs), id]
    );
    return res.json({
      success: true,
      message: "Reply sent to user.",
      data: formatContactInquiry(rows[0]),
    });
  } catch (error) {
    console.error("Admin reply error:", error);
    return res.status(500).json({ success: false, message: "Failed to send reply." });
  }
});

// Public: Submit a contact inquiry
router.post("/", async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: "All fields (name, email, subject, message) are required.",
      });
    }

    const { rows } = await query(
      `
      INSERT INTO contact_inquiries (name, email, subject, message, status)
      VALUES ($1, $2, $3, $4, 'unread')
      RETURNING *;
      `,
      [name.trim(), email.trim().toLowerCase(), subject.trim(), message.trim()]
    );

    return res.status(201).json({
      success: true,
      message: "Inquiry received successfully! Our team will get back to you shortly.",
      data: formatContactInquiry(rows[0]),
    });
  } catch (error) {
    console.error("Contact inquiry creation error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error while sending inquiry.",
    });
  }
});

// Admin: Get all inquiries
router.get("/admin/all", async (req, res) => {
  try {
    const { rows } = await query(
      `SELECT * FROM contact_inquiries ORDER BY created_at DESC;`
    );
    return res.json({
      success: true,
      data: rows.map(formatContactInquiry),
    });
  } catch (error) {
    console.error("Fetch inquiries error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch contact inquiries.",
    });
  }
});

// Admin: Update inquiry status or admin notes
router.patch("/admin/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;

    const { rows } = await query(
      `
      UPDATE contact_inquiries SET
        status = COALESCE($1, status),
        admin_notes = COALESCE($2, admin_notes),
        updated_at = NOW()
      WHERE id::text = $3
      RETURNING *;
      `,
      [status || null, adminNotes !== undefined ? adminNotes : null, id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Inquiry not found.",
      });
    }

    return res.json({
      success: true,
      message: "Inquiry updated successfully.",
      data: formatContactInquiry(rows[0]),
    });
  } catch (error) {
    console.error("Update inquiry error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update inquiry.",
    });
  }
});

// Admin: Delete an inquiry
router.delete("/admin/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await query(
      `DELETE FROM contact_inquiries WHERE id::text = $1 RETURNING *;`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Inquiry not found.",
      });
    }

    return res.json({
      success: true,
      message: "Inquiry deleted successfully.",
      data: formatContactInquiry(rows[0]),
    });
  } catch (error) {
    console.error("Delete inquiry error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete inquiry.",
    });
  }
});

export default router;
