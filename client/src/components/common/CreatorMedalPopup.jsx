import { useEffect, useState } from "react";
import { Award, Gift, Sparkles, CheckCircle2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/components/auth/AuthProvider";
import { getCreatorMedalInfo } from "@/utils/creatorMedal";

const MEDAL_RANK = {
  bronze: 0,
  silver: 1,
  gold: 2,
  platinum: 3,
};

export function CreatorMedalPopup() {
  const { user, profile } = useAuth();
  const [open, setOpen] = useState(false);
  const [medalInfo, setMedalInfo] = useState(null);

  useEffect(() => {
    if (!user || !profile) return;
    if (profile.role !== "creator") return;
    const profileId = profile._id || profile.id;
    if (!profileId) return;

    const info = getCreatorMedalInfo(profile.completedCollabs || 0);
    // Only trigger celebratory upgrade popup for Silver (16+), Gold (41+), Platinum (81+)
    if (MEDAL_RANK[info.tier] < 1) return;

    const storageKey = `pravixo_seen_medal_${profileId}`;
    const lastSeenTier = localStorage.getItem(storageKey) || "bronze";
    if ((MEDAL_RANK[info.tier] || 0) > (MEDAL_RANK[lastSeenTier] || 0)) {
      setMedalInfo(info);
      setOpen(true);
    }
  }, [user, profile]);

  const handleClose = () => {
    const profileId = profile?._id || profile?.id;
    if (profileId && medalInfo?.tier) {
      localStorage.setItem(`pravixo_seen_medal_${profileId}`, medalInfo.tier);
    }
    setOpen(false);
  };

  if (!medalInfo) return null;

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) handleClose(); }}>
      <DialogContent className="max-w-md rounded-3xl border border-primary/30 bg-card p-6 text-center shadow-2xl">
        <DialogHeader className="items-center text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-amber-500/20 via-primary/20 to-rose-500/20 border-2 border-primary/30 shadow-inner">
            <Award className={`h-9 w-9 ${medalInfo.iconClass}`} />
          </div>
          <div className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-primary mb-1">
            <Sparkles className="h-3 w-3" />
            New Medal Unlocked!
          </div>
          <DialogTitle className="font-display text-2xl font-black text-foreground">
            Congratulations! You Earned {medalInfo.medal} Medal
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground mt-1">
            You completed <strong className="text-foreground">{medalInfo.completedCollabs}</strong> collaborations on Pravixo!
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-3 text-left">
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
              <Gift className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-foreground">
                Recognition &amp; Freebies from Pravixo
              </p>
              <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                As a token of appreciation, the Pravixo team will send you official <strong>Recognition &amp; Freebies</strong>. You&apos;ll also receive a congratulations email &amp; notification shortly!
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-secondary/40 px-4 py-3 flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              New Pravixo Commission Rate
            </span>
            <span className="rounded-full bg-primary text-primary-foreground px-3 py-0.5 font-bold">
              {medalInfo.commissionPercent}% fee
            </span>
          </div>
        </div>

        <Button
          type="button"
          onClick={handleClose}
          className="mt-5 w-full rounded-full gradient-sunset border-0 text-white font-bold h-11 shadow-glow cursor-pointer"
        >
          Awesome, Thank You!
        </Button>
      </DialogContent>
    </Dialog>
  );
}

export default CreatorMedalPopup;
