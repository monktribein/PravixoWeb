/**
 * Shared frontend Creator Medal & Pravixo Commission calculator.
 *
 * Rules:
 * - Bronze (0–15 completed):
 *     • 1st collab (0 done): 10% fee (creator gets 90%)
 *     • 2nd collab (1 done): 15% fee (creator gets 85%)
 *     • 3rd–15th collab (2–15 done): 20% fee (creator gets 80%)
 * - Silver (16–40 completed): 18% fee (creator gets 82%)
 * - Gold (41–80 completed): 16% fee (creator gets 84%)
 * - Platinum (81+ completed): 12% fee (creator gets 88%)
 */
export function getCreatorMedalInfo(completedCount = 0) {
  const count = Math.max(0, Number(completedCount) || 0);

  if (count >= 81) {
    return {
      medal: "Platinum",
      tier: "platinum",
      completedCollabs: count,
      commissionPercent: 12,
      creatorPercent: 88,
      nextMedal: null,
      nextTarget: null,
      remainingToNext: 0,
      badgeClass:
        "bg-gradient-to-r from-cyan-500/15 via-sky-500/15 to-indigo-500/15 text-sky-700 dark:text-sky-300 border-sky-400/50",
      iconClass: "text-sky-500",
    };
  }

  if (count >= 41) {
    return {
      medal: "Gold",
      tier: "gold",
      completedCollabs: count,
      commissionPercent: 16,
      creatorPercent: 84,
      nextMedal: "Platinum",
      nextTarget: 81,
      remainingToNext: 81 - count,
      badgeClass:
        "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-400/50",
      iconClass: "text-amber-500",
    };
  }

  if (count >= 16) {
    return {
      medal: "Silver",
      tier: "silver",
      completedCollabs: count,
      commissionPercent: 18,
      creatorPercent: 82,
      nextMedal: "Gold",
      nextTarget: 41,
      remainingToNext: 41 - count,
      badgeClass:
        "bg-slate-400/20 text-slate-700 dark:text-slate-200 border-slate-400/50",
      iconClass: "text-slate-500 dark:text-slate-300",
    };
  }

  let commissionPercent = 20;
  if (count === 0) commissionPercent = 10;
  else if (count === 1) commissionPercent = 15;

  return {
    medal: "Bronze",
    tier: "bronze",
    completedCollabs: count,
    commissionPercent,
    creatorPercent: 100 - commissionPercent,
    nextMedal: "Silver",
    nextTarget: 16,
    remainingToNext: 16 - count,
    badgeClass:
      "bg-orange-500/15 text-orange-800 dark:text-orange-300 border-orange-400/50",
    iconClass: "text-orange-600 dark:text-orange-400",
  };
}
