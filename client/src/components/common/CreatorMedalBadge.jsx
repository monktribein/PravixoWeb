import { Award } from "lucide-react";
import { getCreatorMedalInfo } from "@/utils/creatorMedal";
import { cn } from "@/lib/utils";

export function CreatorMedalBadge({
  completedCollabs = 0,
  showCommission = false,
  size = "sm",
  className = "",
}) {
  const info = getCreatorMedalInfo(completedCollabs);
  const titleText = info.nextMedal
    ? `${info.medal} Medal • ${info.completedCollabs} collabs done • ${info.commissionPercent}% Pravixo fee (${info.remainingToNext} more for ${info.nextMedal})`
    : `${info.medal} Medal • ${info.completedCollabs} collabs done • ${info.commissionPercent}% Pravixo fee`;

  return (
    <span
      title={titleText}
      className={cn(
        "inline-flex items-center gap-1 rounded-full border font-bold whitespace-nowrap shrink-0",
        size === "xs"
          ? "px-2 py-0.5 text-[10px]"
          : size === "md"
          ? "px-3 py-1 text-xs"
          : "px-2.5 py-0.5 text-[11px]",
        info.badgeClass,
        className
      )}
    >
      <Award
        className={cn(
          size === "xs" ? "h-3 w-3" : "h-3.5 w-3.5",
          info.iconClass
        )}
      />
      <span>{info.medal}</span>
      {showCommission && (
        <span className="font-semibold opacity-80">• {info.commissionPercent}% fee</span>
      )}
    </span>
  );
}

export default CreatorMedalBadge;
