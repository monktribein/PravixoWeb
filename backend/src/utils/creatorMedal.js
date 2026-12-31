import { query } from "../config/postgres.js";
import { sendPushToUser } from "./webPush.js";
import { sendEmail } from "../services/emailService.js";

/**
 * Computes Creator Medal & Pravixo Commission Rate from completed collaboration count.
 *
 * Rules:
 * - Bronze (0–15 completed):
 *     • 1st collab (completed = 0): 10% fee (creator gets 90%)
 *     • 2nd collab (completed = 1): 15% fee (creator gets 85%)
 *     • 3rd–15th collab (completed = 2..15): 20% fee (creator gets 80%)
 * - Silver (16–40 completed): 18% fee (creator gets 82%)
 * - Gold (41–80 completed): 16% fee (creator gets 84%)
 * - Platinum (81+ completed): 12% fee (creator gets 88%)
 */
export const getCreatorMedalInfo = (completedCount = 0) => {
  const count = Math.max(0, Number(completedCount) || 0);
  const nextCollabNumber = count + 1;

  if (count >= 81) {
    return {
      medal: "Platinum",
      tier: "platinum",
      completedCollabs: count,
      nextCollabNumber,
      commissionPercent: 12,
      creatorPercent: 88,
      nextMedal: null,
      nextTarget: null,
      remainingToNext: 0,
    };
  }

  if (count >= 41) {
    return {
      medal: "Gold",
      tier: "gold",
      completedCollabs: count,
      nextCollabNumber,
      commissionPercent: 16,
      creatorPercent: 84,
      nextMedal: "Platinum",
      nextTarget: 81,
      remainingToNext: 81 - count,
    };
  }

  if (count >= 16) {
    return {
      medal: "Silver",
      tier: "silver",
      completedCollabs: count,
      nextCollabNumber,
      commissionPercent: 18,
      creatorPercent: 82,
      nextMedal: "Gold",
      nextTarget: 41,
      remainingToNext: 41 - count,
    };
  }

  // Bronze tier (0–15 completed)
  let commissionPercent = 20;
  if (count === 0) {
    commissionPercent = 10; // 1st collaboration
  } else if (count === 1) {
    commissionPercent = 15; // 2nd collaboration
  }

  return {
    medal: "Bronze",
    tier: "bronze",
    completedCollabs: count,
    nextCollabNumber,
    commissionPercent,
    creatorPercent: 100 - commissionPercent,
    nextMedal: "Silver",
    nextTarget: 16,
    remainingToNext: 16 - count,
  };
};

/**
 * Counts a creator's completed collaborations from PostgreSQL.
 */
export const getCreatorCompletedCollabCount = async (creatorId) => {
  if (!creatorId) return 0;
  try {
    const idStr = String(creatorId);
    const res = await query(
      `SELECT COUNT(*)::int AS cnt
       FROM connections
       WHERE creator_id::text = $1
         AND UPPER(COALESCE(status, '')) = 'COMPLETED'`,
      [idStr]
    );
    return Number(res.rows[0]?.cnt || 0);
  } catch (err) {
    console.warn("getCreatorCompletedCollabCount error:", err.message);
    return 0;
  }
};

/**
 * Calculates Pravixo commission & creator payout based on creator's live completed collabs.
 */
export const calculateCreatorCommission = async (creatorId, grossAmount) => {
  const gross = Math.max(0, Number(grossAmount) || 0);
  const completedCount = await getCreatorCompletedCollabCount(creatorId);
  const medalInfo = getCreatorMedalInfo(completedCount);
  const pravixoFee = Math.round((gross * medalInfo.commissionPercent) / 100);
  const creatorAmount = gross - pravixoFee;

  return {
    grossAmount: gross,
    commissionPercent: medalInfo.commissionPercent,
    pravixoFee,
    creatorAmount,
    medalInfo,
  };
};

/**
 * Checks if a creator just hit a new medal milestone (16=Silver, 41=Gold, 81=Platinum)
 * and sends:
 *  - In-app congratulation notification (Recognition & Freebies)
 *  - Web Push notification
 *  - Congratulation HTML Email via sendEmail
 */
export const checkAndNotifyCreatorMedalUpgrade = async (creatorId) => {
  if (!creatorId) return null;
  try {
    const completedCount = await getCreatorCompletedCollabCount(creatorId);
    const milestoneMap = {
      16: "Silver",
      41: "Gold",
      81: "Platinum",
    };
    const unlockedMedal = milestoneMap[completedCount];
    if (!unlockedMedal) return null;

    const info = getCreatorMedalInfo(completedCount);
    const profRes = await query(
      `SELECT id, full_name, email FROM profiles WHERE id::text = $1 LIMIT 1`,
      [String(creatorId)]
    );
    const creator = profRes.rows[0];
    if (!creator) return null;

    const creatorName = creator.full_name || "Creator";
    const notifText = `🎉 Congratulations ${creatorName}! You unlocked the ${unlockedMedal} Medal (${completedCount} collaborations completed). Pravixo will send you official Recognition & Freebies! Your new platform fee is now ${info.commissionPercent}%.`;

    // 1. In-app Notification
    await query(
      `INSERT INTO notifications (recipient_id, sender_id, type, text, target_url, read, created_at)
       VALUES ($1, $1, 'medal_unlocked', $2, '/dashboard/creator', false, $3)`,
      [creator.id, notifText, Date.now()]
    ).catch((e) => console.warn("Medal notification error:", e.message));

    // 2. Web Push Notification
    sendPushToUser(creator.id, {
      title: `🏅 ${unlockedMedal} Medal Unlocked!`,
      body: `Congratulations! You earned ${unlockedMedal} Medal. Pravixo will send you Recognition & Freebies + reduced ${info.commissionPercent}% fee!`,
      url: "/dashboard/creator",
    }).catch(() => {});

    // 3. Congratulations Email
    if (creator.email) {
      sendEmail({
        to: creator.email,
        subject: `🎉 Congratulations! You Unlocked the ${unlockedMedal} Medal on Pravixo`,
        text: notifText,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #eee; border-radius: 16px;">
            <h2 style="color: #BC1224; margin-top: 0;">🏅 Congratulations, ${creatorName}!</h2>
            <p style="font-size: 15px; color: #222;">
              You have completed <strong>${completedCount} collaborations</strong> and officially unlocked the <strong>${unlockedMedal} Medal</strong> on Pravixo!
            </p>
            <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 16px; margin: 18px 0;">
              <p style="margin: 0; font-weight: bold; color: #166534;">🎁 Recognition & Freebies from Pravixo</p>
              <p style="margin: 6px 0 0; font-size: 13px; color: #14532d;">
                As a celebration of your milestone, the Pravixo team will reach out and send you official Recognition &amp; exclusive Freebies.
              </p>
            </div>
            <p style="font-size: 14px; color: #333;">
              <strong>New Pravixo Commission Rate:</strong> ${info.commissionPercent}% (you keep <strong>${info.creatorPercent}%</strong> of every paid collaboration!)
            </p>
            <p style="font-size: 12px; color: #777; margin-top: 24px;">
              Keep creating amazing content!<br/>— Team Pravixo · +91 89292 05573
            </p>
          </div>
        `,
      }).catch((e) => console.warn("Medal email error:", e.message));
    }

    return { unlockedMedal, completedCount, commissionPercent: info.commissionPercent };
  } catch (err) {
    console.warn("checkAndNotifyCreatorMedalUpgrade error:", err.message);
    return null;
  }
};
