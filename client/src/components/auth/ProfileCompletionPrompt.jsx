import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, X } from "lucide-react";

import { useAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/ui/Button";
import pLogoImg from "@/assets/pravixo-p-logo.png";

export default function ProfileCompletionPrompt() {
  const { user, profile, authLoading } = useAuth();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const [open, setOpen] = useState(false);

  const role = profile?.role || user?.role;
  const isCreatorOrBrand = role === "creator" || role === "brand";
  const profileId = profile?._id || user?.id || user?._id || "";
  const storageKey = user
    ? `pravixo_remind_details_${profileId || "user"}`
    : "";
  const savedKey = profileId ? `pravixo_profile_saved_${profileId}` : "";

  const hasUpdatedProfile = Boolean(
    profile?.createdAt &&
      profile?.updatedAt &&
      new Date(profile.updatedAt).getTime() - new Date(profile.createdAt).getTime() > 15000
  );

  const isProfileIncomplete = Boolean(
    profile &&
      isCreatorOrBrand &&
      !hasUpdatedProfile &&
      !String(profile.bio || "").trim() &&
      !String(profile.category || "").trim() &&
      !String(profile.location || "").trim() &&
      !String(profile.phone || "").trim() &&
      !String(profile.handle || "").trim()
  );

  useEffect(() => {
    if (authLoading || !user || !isProfileIncomplete) {
      setOpen(false);
      return;
    }

    // Do not show on auth pages or when already editing details
    const params = new URLSearchParams(search);
    if (
      pathname === "/login" ||
      pathname === "/register" ||
      params.get("edit") === "1"
    ) {
      setOpen(false);
      return;
    }

    const alreadySaved =
      savedKey && localStorage.getItem(savedKey) === "1";
    const remindedBefore =
      storageKey &&
      (localStorage.getItem(storageKey) === "1" ||
        sessionStorage.getItem(storageKey) === "1");
    if (alreadySaved || remindedBefore) {
      setOpen(false);
      return;
    }

    const timer = setTimeout(() => {
      setOpen(true);
    }, 450);

    return () => clearTimeout(timer);
  }, [authLoading, user, isProfileIncomplete, pathname, search, storageKey, savedKey]);

  const handleRemindLater = () => {
    if (storageKey) {
      localStorage.setItem(storageKey, "1");
      sessionStorage.setItem(storageKey, "1");
    }
    setOpen(false);
  };

  const handleFillDetails = () => {
    if (storageKey) {
      localStorage.setItem(storageKey, "1");
      sessionStorage.setItem(storageKey, "1");
    }
    setOpen(false);
    navigate(
      role === "brand" ? "/dashboard/brand?edit=1" : "/dashboard/creator?edit=1"
    );
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/55 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md rounded-3xl border border-border bg-card p-6 sm:p-7 shadow-elevated animate-in fade-in zoom-in-95 duration-200">
        <button
          type="button"
          onClick={handleRemindLater}
          aria-label="Close"
          className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-background p-2 shadow-sm">
            <img
              src={pLogoImg}
              alt="Pravixo"
              className="h-full w-full object-contain"
            />
          </div>

          <h3 className="font-display text-xl font-bold text-foreground">
            Complete your {role === "brand" ? "Brand" : "Creator"} details
          </h3>
          <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
            {role === "brand"
              ? "Add your brand bio, category, and location so creators can trust and connect with your campaigns faster."
              : "Add your bio, niche category, and location so brands can discover your profile and send offers."}
          </p>
        </div>

        <div className="mt-6 flex flex-col items-center gap-3">
          <Button
            type="button"
            onClick={handleFillDetails}
            className="rounded-full h-10 px-7 text-xs sm:text-sm font-bold bg-[#BC1224] hover:bg-[#9E0F1E] dark:bg-[#E89609] dark:hover:bg-[#D18406] text-white dark:text-[#111111] border-0 cursor-pointer"
          >
            <span>Fill the details</span>
            <ArrowRight className="ml-1.5 h-4 w-4" />
          </Button>
          <button
            type="button"
            onClick={handleRemindLater}
            className="text-xs font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground transition-colors cursor-pointer"
          >
            Remind me later
          </button>
        </div>
      </div>
    </div>
  );
}
