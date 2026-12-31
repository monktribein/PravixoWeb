import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowLeft,
  Search,
  Star,
  MapPin,
  AlertTriangle,
  Sparkles,
  TrendingUp,
  Shirt,
  Sparkle,
  Coffee,
  UtensilsCrossed,
  Plane,
  Dumbbell,
  Gamepad2,
  Laptop,
  Coins,
  GraduationCap,
  Clapperboard,
  HeartPulse,
  Camera,
  Music2,
  Trophy,
  Compass,
  Handshake,
  ShieldCheck,
  Shield,
  Wallet,
  Calendar,
  CheckCircle2,
  X,
  Users,
  Megaphone,
  Clock,
  Plus,
  ClipboardCheck,
  RefreshCw,
  Layers,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/Carousel";
import { Marquee } from "@/components/ui/Marquee";
import { motion, AnimatePresence, useScroll, useSpring, useTransform } from "motion/react";

import { useAuth } from "@/components/auth/AuthProvider";
import {
  categories,
  formatFollowers,
  influencers,
  mockBrands,
} from "../data/influencer";
import { getGenderAvatar, DEFAULT_BANNER } from "../utils/avatar";
import { formatINR } from "@/lib/format";
import api from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/Dialog";

import heroBanner from "@/assets/hero-banner.jpg";
import { PravixoMark } from "@/components/common/PravixoLogo";
import { HeroEditorialArt } from "@/components/common/HeroEditorialArt";
import laptopImg from "@/assets/bauhaus/laptop.png";
import cameraImg from "@/assets/bauhaus/camera.png";
import spotlightImg from "@/assets/bauhaus/spotlight.png";


const CATEGORY_METADATA = {
  "Fashion": {
    icon: Shirt,
    gradient: "from-pink-500/20 via-rose-500/10 to-transparent",
    borderGlow: "hover:border-[#BC1224]/30 dark:border-[#E89609]/30 hover:shadow-pink-500/15",
    iconBg: "bg-[#BC1224] dark:bg-[#E89609] text-white shadow-pink-500/25",
    badge: "Trending",
    tagColor: "text-[#BC1224] dark:text-[#E89609] bg-[#BC1224]/10 dark:bg-[#E89609]/15 border-[#BC1224]/30 dark:border-[#E89609]/30",
    desc: "Apparel, runway, streetwear & styling"
  },
  "Beauty": {
    icon: Sparkle,
    gradient: "from-purple-500/20 via-pink-500/10 to-transparent",
    borderGlow: "hover:border-purple-500/50 hover:shadow-purple-500/15",
    iconBg: "bg-gradient-to-tr from-purple-500 to-pink-600 text-white shadow-purple-500/25",
    badge: "Popular",
    tagColor: "text-purple-500 bg-purple-500/10 border-purple-500/20",
    desc: "Makeup, skincare & personal glow"
  },
  "Lifestyle": {
    icon: Coffee,
    gradient: "from-amber-500/20 via-orange-500/10 to-transparent",
    borderGlow: "hover:border-amber-500/50 hover:shadow-amber-500/15",
    iconBg: "bg-gradient-to-tr from-amber-500 to-orange-600 text-white shadow-amber-500/25",
    badge: "High ROI",
    tagColor: "text-amber-500 bg-amber-500/10 border-amber-500/20",
    desc: "Daily vlogs, home decor & routines"
  },
  "Food & Dining": {
    icon: UtensilsCrossed,
    gradient: "from-red-500/20 via-amber-500/10 to-transparent",
    borderGlow: "hover:border-red-500/50 hover:shadow-red-500/15",
    iconBg: "bg-gradient-to-tr from-red-500 to-amber-600 text-white shadow-red-500/25",
    badge: "Hot",
    tagColor: "text-red-500 bg-red-500/10 border-red-500/20",
    desc: "Gourmet recipes, cafe reviews & culinary"
  },
  "Travel": {
    icon: Plane,
    gradient: "from-sky-500/20 via-cyan-500/10 to-transparent",
    borderGlow: "hover:border-sky-500/50 hover:shadow-sky-500/15",
    iconBg: "bg-gradient-to-tr from-sky-500 to-cyan-600 text-white shadow-sky-500/25",
    badge: "Explore",
    tagColor: "text-sky-500 bg-sky-500/10 border-sky-500/20",
    desc: "Wanderlust, destinations & stays"
  },
  "Fitness": {
    icon: Dumbbell,
    gradient: "from-emerald-500/20 via-teal-500/10 to-transparent",
    borderGlow: "hover:border-emerald-500/50 hover:shadow-emerald-500/15",
    iconBg: "bg-gradient-to-tr from-emerald-500 to-teal-600 text-white shadow-emerald-500/25",
    badge: "Active",
    tagColor: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
    desc: "Workouts, nutrition & healthy living"
  },
  "Gaming": {
    icon: Gamepad2,
    gradient: "from-indigo-500/20 via-violet-500/10 to-transparent",
    borderGlow: "hover:border-indigo-500/50 hover:shadow-indigo-500/15",
    iconBg: "bg-gradient-to-tr from-indigo-500 to-violet-600 text-white shadow-indigo-500/25",
    badge: "Esports",
    tagColor: "text-indigo-500 bg-indigo-500/10 border-indigo-500/20",
    desc: "Live streams, walkthroughs & gaming rigs"
  },
  "Technology": {
    icon: Laptop,
    gradient: "from-blue-500/20 via-indigo-500/10 to-transparent",
    borderGlow: "hover:border-blue-500/50 hover:shadow-blue-500/15",
    iconBg: "bg-gradient-to-tr from-blue-500 to-indigo-600 text-white shadow-blue-500/25",
    badge: "Tech Giants",
    tagColor: "text-blue-500 bg-blue-500/10 border-blue-500/20",
    desc: "Gadget unboxing, AI software & setups"
  },
  "Finance": {
    icon: Coins,
    gradient: "from-emerald-600/20 via-green-500/10 to-transparent",
    borderGlow: "hover:border-emerald-500/50 hover:shadow-emerald-500/15",
    iconBg: "bg-gradient-to-tr from-emerald-600 to-green-600 text-white shadow-emerald-500/25",
    badge: "Investing",
    tagColor: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
    desc: "Stocks, crypto, wealth building & taxes"
  },
  "Education": {
    icon: GraduationCap,
    gradient: "from-violet-500/20 via-purple-500/10 to-transparent",
    borderGlow: "hover:border-violet-500/50 hover:shadow-violet-500/15",
    iconBg: "bg-gradient-to-tr from-violet-500 to-purple-600 text-white shadow-violet-500/25",
    badge: "Learn",
    tagColor: "text-violet-500 bg-violet-500/10 border-violet-500/20",
    desc: "Upskilling, exam prep & career growth"
  },
  "Entertainment": {
    icon: Clapperboard,
    gradient: "from-fuchsia-500/20 via-pink-500/10 to-transparent",
    borderGlow: "hover:border-[#BC1224]/30 dark:border-[#E89609]/30 hover:shadow-fuchsia-500/15",
    iconBg: "bg-gradient-to-tr from-fuchsia-500 to-pink-600 text-white shadow-fuchsia-500/25",
    badge: "Viral",
    tagColor: "text-[#BC1224] dark:text-[#E89609] bg-[#BC1224]/10 dark:bg-[#E89609]/15 border-[#BC1224]/30 dark:border-[#E89609]/30",
    desc: "Comedy sketches, podcasts & cinema"
  },
  "Health": {
    icon: HeartPulse,
    gradient: "from-rose-500/20 via-pink-500/10 to-transparent",
    borderGlow: "hover:border-rose-500/50 hover:shadow-rose-500/15",
    iconBg: "bg-gradient-to-tr from-rose-500 to-pink-600 text-white shadow-rose-500/25",
    badge: "Wellness",
    tagColor: "text-rose-500 bg-rose-500/10 border-rose-500/20",
    desc: "Holistic care, mental peace & wellness"
  },
  "Photography": {
    icon: Camera,
    gradient: "from-slate-500/20 via-zinc-500/10 to-transparent",
    borderGlow: "hover:border-slate-400/50 hover:shadow-slate-500/15",
    iconBg: "bg-gradient-to-tr from-slate-600 to-zinc-800 text-white shadow-slate-500/25",
    badge: "Visuals",
    tagColor: "text-slate-400 bg-slate-500/10 border-slate-500/20",
    desc: "Cinematography, photo shoots & gear"
  },
  "Music": {
    icon: Music2,
    gradient: "from-purple-600/20 via-indigo-600/10 to-transparent",
    borderGlow: "hover:border-purple-500/50 hover:shadow-purple-500/15",
    iconBg: "bg-gradient-to-tr from-purple-600 to-indigo-600 text-white shadow-purple-500/25",
    badge: "Audio",
    tagColor: "text-purple-400 bg-purple-500/10 border-purple-500/20",
    desc: "Original tracks, covers & sound artists"
  },
  "Sports": {
    icon: Trophy,
    gradient: "from-orange-500/20 via-amber-500/10 to-transparent",
    borderGlow: "hover:border-orange-500/50 hover:shadow-orange-500/15",
    iconBg: "bg-gradient-to-tr from-orange-500 to-amber-600 text-white shadow-orange-500/25",
    badge: "Athletics",
    tagColor: "text-orange-500 bg-orange-500/10 border-orange-500/20",
    desc: "Cricket, athletics, training & fitness"
  },
  "Other": {
    icon: Compass,
    gradient: "from-primary/20 via-pink-500/10 to-transparent",
    borderGlow: "hover:border-primary/50 hover:shadow-primary/15",
    iconBg: "bg-gradient-to-tr from-primary to-pink-600 text-white shadow-primary/25",
    badge: "Niche",
    tagColor: "text-primary bg-primary/10 border-primary/20",
    desc: "Custom niches, creators & specialities"
  }
};

const ACCENTS = [
  {
    ring: "hover:border-[#BC1224]/30 dark:border-[#E89609]/30 hover:shadow-pink-500/10",
    bar: "bg-[#BC1224] dark:bg-[#E89609]",
    tile: "bg-[#BC1224]/10 dark:bg-[#E89609]/15 text-[#BC1224] dark:text-[#E89609]",
  },
  {
    ring: "hover:border-purple-500/50 hover:shadow-purple-500/10",
    bar: "bg-gradient-to-r from-purple-500 to-indigo-500",
    tile: "bg-purple-500/10 text-purple-500",
  },
  {
    ring: "hover:border-amber-500/50 hover:shadow-amber-500/10",
    bar: "bg-gradient-to-r from-amber-500 to-orange-500",
    tile: "bg-amber-500/10 text-amber-500",
  },
  {
    ring: "hover:border-emerald-500/50 hover:shadow-emerald-500/10",
    bar: "bg-gradient-to-r from-emerald-500 to-teal-500",
    tile: "bg-emerald-500/10 text-emerald-500",
  },
  {
    ring: "hover:border-sky-500/50 hover:shadow-sky-500/10",
    bar: "bg-gradient-to-r from-sky-500 to-blue-500",
    tile: "bg-sky-500/10 text-sky-500",
  },
  {
    ring: "hover:border-rose-500/50 hover:shadow-rose-500/10",
    bar: "bg-gradient-to-r from-rose-500 to-red-500",
    tile: "bg-rose-500/10 text-rose-500",
  },
];

const getCategoryIcon = (name) => {
  const meta = CATEGORY_METADATA[name];
  if (meta && meta.icon) return meta.icon;
  return Compass;
};

const resolveImageUrl = (url) => {
  if (!url || url === "undefined" || url === "null" || typeof url !== "string") return "";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:") || url.startsWith("blob:")) {
    return url;
  }
  if (url.startsWith("/avatars/") || url.startsWith("/icons/") || url.startsWith("/assets/")) {
    return url;
  }
  let base = import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
  if (base.endsWith("/api")) base = base.slice(0, -4);
  const cleanBase = base.replace(/\/$/, "");
  const cleanPath = url.startsWith("/") ? url : `/${url}`;
  return `${cleanBase}${cleanPath}`;
};

function FeaturedProfileCard({ inf, user, handleCardClick }) {
  const isBrand = inf.role === "brand";
  const targetUrl = isBrand ? `/brand/${inf.id}` : `/influencer/${inf.id}`;

  const bannerImg = resolveImageUrl(inf.cover || inf.coverUrl || inf.bannerUrl) || DEFAULT_BANNER;
  const avatarImg = resolveImageUrl(inf.avatar || inf.avatarUrl) || getGenderAvatar(inf.name || "User", inf.gender, inf.role || (isBrand ? "brand" : "creator"));

  const hasBarter = Boolean(inf.isBarterAllowed);
  const priceNum = Number(inf.startingPrice || 0);
  const isPureBarter = hasBarter && priceNum === 0;

  return (
    <Link
      to={targetUrl}
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border/80 bg-card shadow-card transition-all duration-300 hover:-translate-y-2 hover:border-primary/40 hover:shadow-primary/10 card-3d"
    >
      {/* Light sweep hover effect */}
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.04] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-20" />

      {/* COVER / BANNER */}
      <div className="relative aspect-[1361/450] w-full overflow-hidden bg-muted">
        <img
          src={bannerImg}
          alt={inf.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = DEFAULT_BANNER;
          }}
        />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />

        {/* Category & Badge */}
        <div className="absolute right-2 top-2 flex items-center gap-1.5 z-10">
          <Badge
            className="
              rounded-full border-0
              bg-black/60 text-white
              dark:bg-zinc-900/80 dark:text-white
              backdrop-blur-md
              px-2.5 py-0.5 sm:px-3 sm:py-1
              text-[10px] sm:text-xs font-semibold
              transition-colors duration-300
              group-hover:bg-primary group-hover:text-white
            "
          >
            {inf.category}
          </Badge>
        </div>

        {hasBarter && (
          <div className="absolute left-2 top-2 z-10">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/90 text-white backdrop-blur-md px-2.5 py-0.5 text-[10px] font-bold animate-pulse">
              <Handshake className="h-3 w-3" /> Barter
            </span>
          </div>
        )}
      </div>

      {/* PROFILE CONTENT */}
      <div className="-mt-7 flex flex-1 flex-col px-3 pb-3 sm:-mt-10 sm:px-5 sm:pb-5">
        <div className="relative inline-block w-fit">
          <img
            src={avatarImg}
            alt={inf.name}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="relative z-10 h-14 w-14 rounded-full border-4 border-card bg-muted object-cover transition-transform duration-300 group-hover:scale-105 group-hover:ring-2 group-hover:ring-primary/40 sm:h-20 sm:w-20"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = getGenderAvatar(inf.name || "User", inf.gender, inf.role || (isBrand ? "brand" : "creator"));
            }}
          />
        </div>

        <div className="mt-2.5 flex items-start justify-between gap-2 sm:mt-3">
          <div className="min-w-0">
            <h3 className="truncate font-display text-xs font-bold sm:text-base text-foreground group-hover:text-primary transition-colors flex items-center gap-1">
              <span className="truncate">{inf.name}</span>
              {(inf.verificationStatus === "verified" || inf.isVerified) && (
                <ShieldCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-blue-500 shrink-0 inline-block fill-blue-500/15" title="Verified Profile" />
              )}
            </h3>
            <p className="truncate text-[10px] text-muted-foreground sm:text-xs font-medium">
              {inf.handle}
            </p>
          </div>
          <span className="flex shrink-0 items-center gap-0.5 text-xs font-bold text-amber-500 sm:text-sm bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
            <Star className="h-3 w-3 fill-current sm:h-3.5 sm:w-3.5" />
            {inf.rating || 5.0}
          </span>
        </div>

        <div className="mt-auto pt-3">
          {/* LOCATION + FOLLOWERS */}
          <div className="mt-2 flex flex-col justify-between gap-1 border-t border-border/80 pt-2.5 text-[10px] sm:mt-3 sm:flex-row sm:items-center sm:text-xs">
            <span className="flex items-center gap-1 truncate text-muted-foreground font-medium">
              <MapPin className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-primary/70" />
              {inf.location?.split(",")[0] || "India"}
            </span>
            <span className="font-semibold text-foreground">
              {formatFollowers(inf.followers || 0)}{" "}
              <span className="text-muted-foreground font-normal">followers</span>
            </span>
          </div>

          {/* PRICE / BARTER */}
          <div className="mt-2 flex items-center justify-between text-[11px] sm:text-sm">
            <span className="text-muted-foreground font-medium text-[10px] sm:text-xs">
              {isPureBarter ? "Collaboration" : "Starting from"}
            </span>

            {isPureBarter ? (
              <span className="inline-flex items-center gap-1 font-display text-xs font-bold text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full transition-transform duration-300 group-hover:scale-105">
                <Handshake className="h-3.5 w-3.5" /> Barter Deal
              </span>
            ) : (
              <div className="flex items-center gap-1.5">
                <span className="font-display text-xs font-black text-gradient-sunset sm:text-base">
                  {formatINR(priceNum)}
                </span>
                {hasBarter && (
                  <span className="inline-flex items-center gap-0.5 text-[9px] sm:text-[10px] font-bold text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.2 rounded-md">
                    <Handshake className="h-2.5 w-2.5" /> Barter
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

const FALLBACK_CAMPAIGNS = [
  {
    _id: "camp_1",
    title: "Summer Linen Collection 2026",
    description: "Looking for high-engagement fashion and lifestyle creators for our upcoming linen apparel launch with aesthetic styling reels and stories.",
    category: "Fashion",
    location: "Mumbai, India",
    brand: {
      fullName: "Zara Studio India",
      avatarUrl: "https://images.unsplash.com/photo-1544441893-675973e31985?w=150&auto=format&fit=crop&q=80",
      location: "Mumbai, India",
      verificationStatus: "verified",
    },
    totalBudget: 75000,
    creatorMinBudget: 8000,
    creatorMaxBudget: 15000,
    isBarterAllowed: true,
    minFollowers: 10000,
    deliverables: ["1 Dedicated Reel", "2 Story Posts with Link"],
    startDate: "2026-10-01",
    endDate: "2026-10-25",
  },
  {
    _id: "camp_2",
    title: "Organic Plant Protein Shake Review",
    description: "Seeking fitness creators, trainers, and athletes to test and review our all-new 100% plant-based protein formula in high-energy workout reels.",
    category: "Fitness",
    location: "Bengaluru, India",
    brand: {
      fullName: "Fast&Up Nutrition",
      avatarUrl: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=150&auto=format&fit=crop&q=80",
      location: "Bengaluru, India",
      verificationStatus: "verified",
    },
    totalBudget: 120000,
    creatorMinBudget: 12000,
    creatorMaxBudget: 25000,
    isBarterAllowed: true,
    minFollowers: 15000,
    deliverables: ["1 High-Energy Reel", "1 Carousel Post"],
    startDate: "2026-10-05",
    endDate: "2026-10-30",
  },
];

function HomeCampaignCard({ camp, isCreator, onCardClick, onApplyClick }) {
  const brandName = camp.brand?.fullName || camp.brand?.name || "Brand Partner";
  const brandAvatar = resolveImageUrl(camp.brand?.avatarUrl || camp.brand?.avatar) || getGenderAvatar(brandName, "male", "brand");
  const isBarter = Boolean(camp.isBarterAllowed);
  const minBudget = Number(camp.creatorMinBudget || camp.minBudgetPerCreator || camp.budgetPerCreator || 0);
  const maxBudget = Number(camp.creatorMaxBudget || camp.maxBudgetPerCreator || camp.totalBudget || minBudget || 0);
  const minFollowers = Number(camp.minFollowers || 0);

  const isApplied = Boolean(camp.isRequested || camp.requestStatus === "pending");
  const isAccepted = Boolean(camp.isParticipating || camp.requestStatus === "accepted");

  return (
    <div
      onClick={onCardClick}
      className={cn(
        "group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border bg-card p-5 sm:p-6 shadow-card transition-all duration-300 hover:-translate-y-2 cursor-pointer card-3d",
        isAccepted
          ? "border-emerald-500/40 shadow-emerald-500/10"
          : isApplied
          ? "border-amber-500/40 shadow-amber-500/10"
          : "border-border/80 hover:border-[#BC1224]/30 dark:border-[#E89609]/30 hover:shadow-pink-500/10"
      )}
    >
      {/* Background soft ambient gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-pink-500/[0.03] via-transparent to-purple-500/[0.03] pointer-events-none" />

      <div className="relative space-y-4">
        {/* Brand Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={brandAvatar}
              alt={brandName}
              className="h-11 w-11 rounded-2xl border-2 border-border/80 object-cover bg-muted shrink-0 group-hover:border-[#BC1224]/30 dark:border-[#E89609]/30 transition-colors"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = getGenderAvatar(brandName, "male", "brand");
              }}
            />
            <div className="min-w-0">
              <h4 className="text-sm font-bold text-foreground truncate flex items-center gap-1 group-hover:text-[#BC1224] dark:text-[#E89609] transition-colors">
                <span className="truncate">{brandName}</span>
                {(camp.brand?.verificationStatus === "verified" || camp.brand?.isVerified) && (
                  <ShieldCheck className="h-3.5 w-3.5 text-blue-500 shrink-0 inline-block fill-blue-500/15" title="Verified Brand" />
                )}
              </h4>
              <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                <MapPin className="h-3 w-3 text-[#BC1224] dark:text-[#E89609]/70 shrink-0" />
                <span className="truncate">{camp.location || camp.brand?.location || "Pan India"}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isAccepted ? (
              <Badge className="rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-[10px] font-bold shrink-0 px-2.5 py-0.5 flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" /> Joined
              </Badge>
            ) : isApplied ? (
              <Badge className="rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-[10px] font-bold shrink-0 px-2.5 py-0.5 flex items-center gap-1">
                <Clock className="h-3 w-3" /> Applied
              </Badge>
            ) : (
              <Badge className="rounded-full bg-[#BC1224]/10 dark:bg-[#E89609]/15 text-[#BC1224] dark:text-[#E89609] border border-[#BC1224]/30 dark:border-[#E89609]/30 text-[10px] font-bold shrink-0 px-2.5 py-0.5">
                {camp.category || "General"}
              </Badge>
            )}
          </div>
        </div>

        {/* Title & Description */}
        <div>
          <h3 className="font-display text-base font-bold text-foreground line-clamp-1 group-hover:text-[#BC1224] dark:text-[#E89609] transition-colors">
            {camp.title}
          </h3>
          <p className="mt-1.5 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
            {camp.description}
          </p>
        </div>

        {/* Deliverables / Badges */}
        {camp.deliverables && camp.deliverables.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {camp.deliverables.slice(0, 2).map((deliv, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 rounded-lg bg-secondary/60 text-[10px] font-medium text-foreground px-2 py-0.5 border border-border/50"
              >
                <Sparkles className="h-2.5 w-2.5 text-[#BC1224] dark:text-[#E89609]" />
                <span className="truncate max-w-[120px]">
                  {typeof deliv === "object" ? `${deliv.quantity || 1}x ${deliv.type || "Deliverable"}` : deliv}
                </span>
              </span>
            ))}
            {camp.deliverables.length > 2 && (
              <span className="rounded-lg bg-secondary/60 text-[10px] font-medium text-muted-foreground px-1.5 py-0.5 border border-border/50">
                +{camp.deliverables.length - 2} more
              </span>
            )}
          </div>
        )}
      </div>

      {/* Budget & Action Strip */}
      <div className="relative mt-5 border-t border-border/70 pt-3.5 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <div className="space-y-0.5">
            <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground block">
              Creator Payout
            </span>
            <div className="flex items-center gap-1.5">
              <span className="font-display text-sm sm:text-base font-black text-[#E89609]">
                {minBudget > 0
                  ? maxBudget > minBudget
                    ? `₹${minBudget.toLocaleString()} - ₹${maxBudget.toLocaleString()}`
                    : `₹${minBudget.toLocaleString()}`
                  : isBarter
                  ? "Product Perks"
                  : `₹${Number(camp.totalBudget || 0).toLocaleString()}`}
              </span>
              {isBarter && (
                <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.2 text-[9px] font-bold text-emerald-600">
                  <Handshake className="h-2.5 w-2.5" /> Barter
                </span>
              )}
            </div>
          </div>

          {minFollowers > 0 && (
            <div className="text-right">
              <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground block">
                Requirement
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-foreground">
                <Users className="h-3 w-3 text-[#BC1224] dark:text-[#E89609]" />
                {minFollowers >= 1000 ? `${(minFollowers / 1000).toFixed(0)}k+` : minFollowers} fans
              </span>
            </div>
          )}
        </div>

        {isAccepted ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onApplyClick) onApplyClick();
            }}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 py-2 text-xs font-bold transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Active Collaboration</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </button>
        ) : isApplied ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onApplyClick) onApplyClick();
            }}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-amber-500/15 hover:bg-amber-500/25 text-amber-600 dark:text-amber-400 border border-amber-500/30 py-2 text-xs font-bold transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
          >
            <Clock className="h-3.5 w-3.5" />
            <span>Applied (Pending Brand Review)</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </button>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onApplyClick) onApplyClick();
            }}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-full gradient-sunset py-2 text-xs font-bold text-white transition-all hover:scale-[1.02] active:scale-95 group-hover:opacity-95 cursor-pointer"
          >
            <span>{isCreator ? "Apply to Campaign" : "Explore Campaign"}</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </button>
        )}
      </div>
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [pendingRedirectUrl, setPendingRedirectUrl] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedCampaignDetail, setSelectedCampaignDetail] = useState(null);
  const [showCreatorSignupModal, setShowCreatorSignupModal] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [howItWorksTab, setHowItWorksTab] = useState("creator");
  const [roleBanners, setRoleBanners] = useState(null);
  const [roleBannerSlideIdx, setRoleBannerSlideIdx] = useState(0);

  useEffect(() => {
    const role = profile?.role;
    if (role !== "creator" && role !== "brand") return;
    const rb = roleBanners?.[role];
    const count = Array.isArray(rb?.slides) ? rb.slides.length : 1;
    if (count <= 1) return;
    const timer = setInterval(() => {
      setRoleBannerSlideIdx((prev) => (prev + 1) % count);
    }, 5000);
    return () => clearInterval(timer);
  }, [profile?.role, roleBanners]);

  useEffect(() => {
    if (profile?.role === "brand" || profile?.role === "creator") {
      setHowItWorksTab(profile.role);
    }
  }, [profile?.role]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.get(`/role-banners?t=${Date.now()}`);
        if (active && res.data?.success && res.data?.data) {
          setRoleBanners(res.data.data);
        }
      } catch {
        // non-blocking
      }
    })();
    return () => {
      active = false;
    };
  }, []);
  const [benefitsTab, setBenefitsTab] = useState("creator");

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });
  const heroLineScale = useTransform(scaleX, [0, 0.06], [0.11, 1]);

  const [liveCreators, setLiveCreators] = useState([]);
  const [liveBrands, setLiveBrands] = useState([]);
  const [liveCampaigns, setLiveCampaigns] = useState([]);
  const [campaignFilter, setCampaignFilter] = useState("my_category");

  const [creatorsApi, setCreatorsApi] = useState(null);
  const [brandsApi, setBrandsApi] = useState(null);
  const [campaignsApi, setCampaignsApi] = useState(null);
  const categoriesScrollRef = useRef(null);

  const [creatorsHovered, setCreatorsHovered] = useState(false);
  const [brandsHovered, setBrandsHovered] = useState(false);
  const [campaignsHovered, setCampaignsHovered] = useState(false);
  const [categoriesHovered, setCategoriesHovered] = useState(false);

  const [creatorsIndex, setCreatorsIndex] = useState(0);
  const [brandsIndex, setBrandsIndex] = useState(0);
  const [campaignsIndex, setCampaignsIndex] = useState(0);
  const [categoriesIndex, setCategoriesIndex] = useState(0);

  const [creatorsSnaps, setCreatorsSnaps] = useState([]);
  const [brandsSnaps, setBrandsSnaps] = useState([]);
  const [campaignsSnaps, setCampaignsSnaps] = useState([]);
  const [categoriesSnaps, setCategoriesSnaps] = useState([]);

  useEffect(() => {
    document.title = "Pravixo — Hire creators that move the needle";

    const fetchLiveProfilesAndCampaigns = async () => {
      try {
        const creatorId = profile?._id || user?.id || user?._id;
        const [creatorsRes, brandsRes, campaignsRes] = await Promise.all([
          api.get("/profiles", { params: { role: "creator" } }).catch(() => ({ data: [] })),
          api.get("/profiles", { params: { role: "brand" } }).catch(() => ({ data: [] })),
          api.get("/campaigns/discover", { params: creatorId ? { creatorId } : {} }).catch(() => ({ data: [] })),
        ]);

        const creatorsData =
          creatorsRes.data?.data ||
          creatorsRes.data?.profiles ||
          creatorsRes.data ||
          [];

        const brandsData =
          brandsRes.data?.data ||
          brandsRes.data?.profiles ||
          brandsRes.data ||
          [];

        const campaignsData =
          campaignsRes.data?.data ||
          campaignsRes.data?.campaigns ||
          campaignsRes.data ||
          [];

        if (Array.isArray(creatorsData)) {
          setLiveCreators(creatorsData);
        }
        if (Array.isArray(brandsData)) {
          setLiveBrands(brandsData);
        }
        if (Array.isArray(campaignsData) && campaignsData.length > 0) {
          setLiveCampaigns(campaignsData);
        }
      } catch (error) {
        console.error("Failed to load profiles/campaigns for home:", error);
      }
    };

    fetchLiveProfilesAndCampaigns();
  }, [profile?._id, user?.id, user?._id]);

  const creatorCategories = useMemo(() => {
    if (!profile?.category) return [];
    return String(profile.category)
      .split(",")
      .map((c) => c.trim().toLowerCase())
      .filter(Boolean);
  }, [profile?.category]);

  const featuredCampaigns = useMemo(() => {
    const source = Array.isArray(liveCampaigns) ? liveCampaigns : [];
    if (profile?.role === "creator" && campaignFilter === "my_category") {
      if (creatorCategories.length === 0) return [];
      return source
        .filter((camp) => {
          const campCat = String(camp.category || "").toLowerCase();
          const niches = Array.isArray(camp.targetNiches)
            ? camp.targetNiches.map((n) => String(n).toLowerCase())
            : [];
          return creatorCategories.some(
            (cc) => campCat.includes(cc) || niches.some((n) => n.includes(cc) || cc.includes(n))
          );
        })
        .slice(0, 10);
    }
    return source.slice(0, 10);
  }, [liveCampaigns, profile?.role, campaignFilter, creatorCategories]);

  const isTestOrDummyProfile = (p) => {
    if (!p) return true;
    if (p.isSuspended) return true;
    const name = (p.fullName || p.name || "").toLowerCase().trim();
    const email = (p.email || "").toLowerCase().trim();
    if (email.includes("@pravixo.test") || email.includes("@test.com")) return true;
    return /task20|impostor|suspended|test brand|alice referrer|bob creator|charlie creator|^test$|^ppp$|^llalla$/i.test(name);
  };

  const featuredCreators = useMemo(() => {
    const live = (liveCreators || [])
      .filter((p) => !isTestOrDummyProfile(p))
      .map((p) => ({
        id: p._id || p.id,
        name: p.fullName || p.name || "Creator",
        handle:
          p.handle ? `@${p.handle.replace(/^@+/, '')}` :
          `@${(p.fullName || p.name || "creator")
            .toLowerCase()
            .replace(/\s/g, "")}`,
        category: p.category || "General",
        followers:
          (p.instagramFollowers || 0) +
          (p.facebookFollowers || 0) +
          (p.linkedinFollowers || 0) +
          (p.youtubeFollowers || 0) +
          (p.quoraFollowers || 0) +
          (p.twitterFollowers || 0),
        startingPrice: p.startingPrice || 0,
        isBarterAllowed: Boolean(p.isBarterAllowed),
        location: p.location || "India",
        rating: p.rating ?? 5.0,
        reviews: p.reviewsCount ?? 0,
        available: true,
        gender: p.gender === "prefer_not_to_say" ? "" : (p.gender || ""),
        avatar: resolveImageUrl(p.avatarUrl || p.avatar || p.profileImage) ||
          getGenderAvatar(p.fullName || p.name || "Creator", p.gender, "creator"),
        cover: resolveImageUrl(p.coverUrl || p.cover || p.bannerUrl) ||
          DEFAULT_BANNER,
        hasRealAvatar: Boolean(resolveImageUrl(p.avatarUrl || p.avatar || p.profileImage)) &&
          !/dicebear|avataaars|preset|\/avatars\/|data:image\/svg/i.test(
            resolveImageUrl(p.avatarUrl || p.avatar || p.profileImage) || ""
          ),
        hasRealCover: Boolean(resolveImageUrl(p.coverUrl || p.cover || p.bannerUrl)),
        bio: p.bio || "",
        verificationStatus: p.verificationStatus || (p.isVerified ? "verified" : "unverified"),
        role: p.role || "creator",
      }));

    const orderedLive = [...live].sort((a, b) => {
      if (profile?.role === "creator") {
        if (a.id === profile?._id) return -1;
        if (b.id === profile?._id) return 1;
      }
      const scoreA = (a.hasRealAvatar ? 4 : 0) + (a.hasRealCover ? 2 : 0) + (a.followers > 0 ? 1 : 0);
      const scoreB = (b.hasRealAvatar ? 4 : 0) + (b.hasRealCover ? 2 : 0) + (b.followers > 0 ? 1 : 0);
      return scoreB - scoreA;
    });

    return orderedLive.length > 0 ? orderedLive.slice(0, 12) : influencers.slice(0, 6);
  }, [liveCreators, profile]);

  const featuredBrands = useMemo(() => {
    const live = (liveBrands || [])
      .filter((p) => !isTestOrDummyProfile(p))
      .map((p) => ({
        id: p._id || p.id,
        name: p.fullName || p.name || "Brand",
        handle:
          p.handle ||
          `@${(p.fullName || p.name || "brand")
            .toLowerCase()
            .replace(/\s/g, "")}`,
        category: p.category || "General",
        followers: 0,
        startingPrice: p.startingPrice || 0,
        isBarterAllowed: Boolean(p.isBarterAllowed),
        location: p.location || "India",
        rating: p.rating ?? 5.0,
        reviews: p.reviewsCount ?? 0,
        available: true,
        gender: p.gender === "prefer_not_to_say" ? "" : (p.gender || ""),
        avatar: resolveImageUrl(p.avatarUrl || p.avatar || p.profileImage) ||
          getGenderAvatar(p.fullName || p.name || "Brand", p.gender, "brand"),
        cover: resolveImageUrl(p.coverUrl || p.cover || p.bannerUrl) ||
          DEFAULT_BANNER,
        hasRealAvatar: Boolean(resolveImageUrl(p.avatarUrl || p.avatar || p.profileImage)) &&
          !/dicebear|avataaars|preset|\/avatars\/|data:image\/svg/i.test(
            resolveImageUrl(p.avatarUrl || p.avatar || p.profileImage) || ""
          ),
        hasRealCover: Boolean(resolveImageUrl(p.coverUrl || p.cover || p.bannerUrl)),
        bio: p.bio || "",
        verificationStatus: p.verificationStatus || (p.isVerified ? "verified" : "unverified"),
        role: p.role || "brand",
      }))
      .sort((a, b) => {
        const scoreA = (a.hasRealCover ? 4 : 0) + (a.hasRealAvatar ? 2 : 0) + (a.verificationStatus === "verified" ? 1 : 0);
        const scoreB = (b.hasRealCover ? 4 : 0) + (b.hasRealAvatar ? 2 : 0) + (b.verificationStatus === "verified" ? 1 : 0);
        return scoreB - scoreA;
      });

    return live.length > 0 ? live.slice(0, 12) : mockBrands.slice(0, 6);
  }, [liveBrands]);

  const handleProfileCardClick = (profileId, role) => {
    const targetUrl =
      role === "brand" ? `/brand/${profileId}` : `/influencer/${profileId}`;
    if (user) {
      navigate(targetUrl);
      return;
    }
    setPendingRedirectUrl(targetUrl);
    setShowAuthModal(true);
  };

  const handleSearch = (e) => {
    e?.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/browse?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate("/browse");
    }
  };

  const isSuspended =
    profile?.isSuspended &&
    profile?.suspendedUntil &&
    new Date(profile.suspendedUntil) > new Date();

  // Continuous gentle auto-scroll for categories
  useEffect(() => {
    const el = categoriesScrollRef.current;
    if (!el || categoriesHovered) return;

    let rafId;
    let carry = 0;

    const step = () => {
      if (el && !categoriesHovered) {
        carry += 0.55;
        if (carry >= 1) {
          const px = Math.floor(carry);
          carry -= px;
          el.scrollLeft += px;
          const half = el.scrollWidth / 2;
          if (half > 0 && el.scrollLeft >= half) {
            el.scrollLeft -= half;
          }
        }
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [categoriesHovered]);

  // Autoplay for creators
  useEffect(() => {
    if (!creatorsApi || creatorsHovered) return;
    const interval = setInterval(() => {
      creatorsApi.scrollNext();
    }, 4000);
    return () => clearInterval(interval);
  }, [creatorsApi, creatorsHovered]);

  // Autoplay for brands
  useEffect(() => {
    if (!brandsApi || brandsHovered) return;
    const interval = setInterval(() => {
      brandsApi.scrollNext();
    }, 4000);
    return () => clearInterval(interval);
  }, [brandsApi, brandsHovered]);

  // Autoplay for campaigns
  useEffect(() => {
    if (!campaignsApi || campaignsHovered) return;
    const interval = setInterval(() => {
      campaignsApi.scrollNext();
    }, 4500);
    return () => clearInterval(interval);
  }, [campaignsApi, campaignsHovered]);

  // Campaigns snaps & select listener
  useEffect(() => {
    if (!campaignsApi) return;
    const updateCampaigns = () => {
      setCampaignsSnaps(campaignsApi.scrollSnapList?.() || []);
      setCampaignsIndex(campaignsApi.selectedScrollSnap?.() || 0);
    };
    updateCampaigns();
    campaignsApi.on?.("select", updateCampaigns);
    return () => {
      campaignsApi.off?.("select", updateCampaigns);
    };
  }, [campaignsApi]);

  // Brands snaps & select listener
  useEffect(() => {
    if (!brandsApi) return;
    const updateBrands = () => {
      setBrandsSnaps(brandsApi.scrollSnapList?.() || []);
      setBrandsIndex(brandsApi.selectedScrollSnap?.() || 0);
    };
    updateBrands();
    brandsApi.on?.("select", updateBrands);
    return () => {
      brandsApi.off?.("select", updateBrands);
    };
  }, [brandsApi]);

  // Creators snaps & select listener
  useEffect(() => {
    if (!creatorsApi) return;
    const updateCreators = () => {
      setCreatorsSnaps(creatorsApi.scrollSnapList?.() || []);
      setCreatorsIndex(creatorsApi.selectedScrollSnap?.() || 0);
    };
    updateCreators();
    creatorsApi.on?.("select", updateCreators);
    return () => {
      creatorsApi.off?.("select", updateCreators);
    };
  }, [creatorsApi]);

  return (
    <div className="overflow-hidden">
      {/* Subtle Top Scroll Progress Indicator */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[2.5px] gradient-sunset origin-left z-50 pointer-events-none"
      />
      {/* SUSPENSION ALERT */}
      {isSuspended && (
        <div className="border-b border-destructive/30 bg-destructive/15 px-4 py-3 text-center text-sm font-medium text-destructive">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              Your account is temporarily suspended until{" "}
              {new Date(profile.suspendedUntil).toLocaleDateString()}. Reason:{" "}
              {profile.suspensionReason || "Guideline violation"}
            </span>
          </div>
        </div>
      )}

      {/* HERO — ROLE-SPECIFIC BANNER FOR LOGGED-IN CREATOR/BRAND OR EDITORIAL HERO FOR GUESTS */}
      {user && (profile?.role === "creator" || profile?.role === "brand") ? (
        (() => {
          const activeRole = profile.role;
          const rb = roleBanners?.[activeRole] || {};
          const isCreator = activeRole === "creator";
          const slides =
            Array.isArray(rb.slides) && rb.slides.length > 0 ? rb.slides : [rb];
          const safeIdx = slides.length > 0 ? roleBannerSlideIdx % slides.length : 0;
          const banner = slides[safeIdx] || rb;
          const detailLines = String(banner.details || "")
            .split("\n")
            .map((l) => l.replace(/^[•\-*]\s*/, "").trim())
            .filter(Boolean);
          const rawBannerUrl =
            banner.imageUrl ||
            (isCreator ? "/creator-home-banner.png" : "/brand-home-banner.png");
          const bannerImgSrc = rawBannerUrl.startsWith("/uploads/")
            ? resolveImageUrl(rawBannerUrl)
            : rawBannerUrl;

          return (
            <section className="relative w-full overflow-hidden bg-[#F6ECE3] dark:bg-[#141414] border-b border-[#111111]/12 dark:border-white/10 pt-10 sm:pt-14">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-7 sm:pb-9">
                {rb.enabled !== false && (
                  <div className="space-y-5">
                    {bannerImgSrc ? (
                      <div className="relative w-full overflow-hidden dark:rounded-2xl dark:border dark:border-white/12 dark:bg-[#1C1C1C]">
                        <img
                          key={bannerImgSrc}
                          src={bannerImgSrc}
                          alt={banner.title || (isCreator ? "Creators Banner" : "Brands Banner")}
                          className="w-full h-auto object-contain mix-blend-multiply dark:mix-blend-normal transition-opacity duration-500"
                        />
                        {slides.length > 1 && (
                          <>
                            <button
                              type="button"
                              aria-label="Previous banner slide"
                              onClick={() =>
                                setRoleBannerSlideIdx(
                                  (prev) => (prev - 1 + slides.length) % slides.length
                                )
                              }
                              className="absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center transition-colors cursor-pointer"
                            >
                              ‹
                            </button>
                            <button
                              type="button"
                              aria-label="Next banner slide"
                              onClick={() =>
                                setRoleBannerSlideIdx((prev) => (prev + 1) % slides.length)
                              }
                              className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center transition-colors cursor-pointer"
                            >
                              ›
                            </button>
                            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-1">
                              {slides.map((_, dotIdx) => (
                                <button
                                  key={dotIdx}
                                  type="button"
                                  aria-label={`Go to slide ${dotIdx + 1}`}
                                  onClick={() => setRoleBannerSlideIdx(dotIdx)}
                                  className={`h-2 rounded-full transition-all cursor-pointer ${
                                    dotIdx === safeIdx
                                      ? "w-5 bg-white"
                                      : "w-2 bg-white/50 hover:bg-white/80"
                                  }`}
                                />
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
                        <div className="lg:col-span-7 flex flex-col items-start gap-3.5">
                          <div className="inline-flex items-center gap-2 rounded-full border border-[#BC1224]/25 dark:border-[#E89609]/35 bg-white/80 dark:bg-[#1C1C1C] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#BC1224] dark:text-[#E89609]">
                            <span>{banner.badge || (isCreator ? "Creator Hub" : "Brand Studio")}</span>
                          </div>
                          <h1 className="font-display font-bold tracking-tight text-[clamp(1.85rem,3.6vw,3rem)] leading-[1.08] text-[#111111] dark:text-[#FDFDFD]">
                            {banner.title}
                          </h1>
                          <div className="h-[3px] w-16 bg-[#BC1224] dark:bg-[#E89609]" />
                          <p className="font-editorial-italic text-lg sm:text-xl leading-snug text-[#2C2C2C] dark:text-white/80 max-w-xl">
                            {banner.subtitle}
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      {detailLines.length > 0 && (
                        <ul className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs sm:text-sm text-[#2C2C2C] dark:text-white/80">
                          {detailLines.map((line, i) => (
                            <li key={i} className="flex items-center gap-2">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#BC1224] dark:bg-[#E89609] shrink-0" />
                              <span>{line}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="flex flex-nowrap items-center gap-1.5 sm:gap-2.5 shrink-0 w-full sm:w-auto">
                        <Link
                          to={
                            banner.ctaUrl ||
                            (isCreator ? "/dashboard/creator?tab=campaigns" : "/browse?role=creator")
                          }
                          className="inline-flex items-center justify-center gap-1 sm:gap-1.5 rounded-full bg-[#BC1224] hover:bg-[#9E0F1E] dark:bg-[#E89609] dark:hover:bg-[#D18406] px-2.5 sm:px-5 h-8 sm:h-10 text-[10px] sm:text-sm font-bold text-white dark:text-[#111111] transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>
                            {banner.ctaLabel ||
                              (isCreator ? "Explore Open Campaigns" : "Browse Verified Creators")}
                          </span>
                          <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 shrink-0" />
                        </Link>

                        <Link
                          to={isCreator ? "/dashboard/creator" : "/dashboard/brand"}
                          className="inline-flex items-center justify-center gap-1 sm:gap-1.5 rounded-full border border-[#111111]/20 dark:border-white/20 bg-white/85 dark:bg-[#1C1C1C] px-2.5 sm:px-4 h-8 sm:h-10 text-[10px] sm:text-sm font-bold text-[#111111] dark:text-white hover:border-[#BC1224] dark:hover:border-[#E89609] transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>{isCreator ? "Creator Dashboard" : "Brand Dashboard"}</span>
                        </Link>

                        <Link
                          to="/contact"
                          className="inline-flex items-center justify-center gap-1 sm:gap-1.5 rounded-full border border-[#111111]/15 dark:border-border bg-white/60 dark:bg-card px-2.5 sm:px-4 h-8 sm:h-10 text-[10px] sm:text-xs font-semibold text-[#2C2C2C] dark:text-muted-foreground hover:text-[#BC1224] dark:hover:text-[#E89609] transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>Have any query?</span>
                          <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* COMPACT ROLE-SPECIFIC QUICK STRIP */}
                <div className="border-t border-[#111111]/15 dark:border-white/15 py-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#BC1224] dark:text-[#E89609] block">
                      {isCreator ? "Creator Flow" : "Brand Flow"}
                    </span>
                    <p className="text-xs sm:text-sm font-semibold text-[#111111] dark:text-white mt-0.5">
                      {isCreator
                        ? "Discover Briefs → Negotiate in Chat → Work Under Escrow → Get Paid in 24h"
                        : "Discover Creators → Send Offer → Fund Escrow → Approve & Complete"}
                    </p>
                  </div>
                  <Link
                    to={`/how-it-works?role=${activeRole}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#111111]/20 dark:border-white/20 bg-white dark:bg-[#1C1C1C] px-4 py-2 text-xs font-bold text-[#111111] dark:text-white hover:border-[#BC1224] hover:text-[#BC1224] dark:hover:border-[#E89609] dark:hover:text-[#E89609] transition-colors shrink-0"
                  >
                    <span>Get Full Information</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </section>
          );
        })()
      ) : (
      <section className="relative w-full overflow-hidden bg-[#F6ECE3] dark:bg-[#141414] border-b border-[#111111]/12 dark:border-white/10 pt-12 sm:pt-16">
        {/* Top Hero Block with flush-right spotlight matching reference */}
        <div className="relative w-full">
          {/* Flush-right spotlight on wide desktop (xl+) */}
          <div className="pointer-events-none hidden xl:block absolute right-0 -bottom-3.5 z-10">
            <motion.img
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.15 }}
              src={spotlightImg}
              alt=""
              style={{ clipPath: "polygon(30% 0%, 88% 0%, 88% 100%, 4% 100%)" }}
              className="relative w-[260px] 2xl:w-[320px] translate-x-10 object-contain mix-blend-multiply dark:mix-blend-normal"
            />
          </div>

          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end">
            {/* LEFT COLUMN: EDITORIAL HEADLINE + SEARCH + CTAS */}
            <div className="lg:col-span-6 flex flex-col items-start gap-4 pb-2 lg:pb-12">
              
              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="font-display font-bold tracking-tight select-none text-[clamp(2.25rem,4.2vw,3.65rem)] leading-[1.03] text-[#111111] dark:text-[#FDFDFD]"
              >
                Find the right{" "}
                <span className="font-editorial-italic text-[1.14em] text-[#BC1224] dark:text-[#E89609] font-normal pr-1">
                  influencers
                </span>
                <br />
                for your Brand in Minutes.
              </motion.h1>

              <motion.div
                style={{ scaleX: heroLineScale }}
                className="h-1 w-full max-w-md bg-[#BC1224] origin-left"
              />

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.08 }}
                className="font-editorial-italic max-w-md text-lg sm:text-xl text-[#2C2C2C] dark:text-white/80 leading-snug"
              >
                A creative space for meaningful collaborations — direct escrow-protected deals for brands & creators.
              </motion.p>

              {/* Search Bar */}
              <motion.form
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.14 }}
                onSubmit={handleSearch}
                className="flex w-full max-w-lg items-center gap-2 rounded-full border border-[#111111]/15 dark:border-border bg-white dark:bg-card p-1.5 pl-4 focus-within:border-[#BC1224] transition-colors mt-1"
              >
                <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search creators by niche, location, or 'barter'..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-muted-foreground font-medium min-w-0"
                />
                <Button
                  type="submit"
                  size="sm"
                  className="rounded-full bg-[#BC1224] hover:bg-[#9E0F1E] dark:bg-[#E89609] dark:hover:bg-[#D18406] border-0 px-5 py-2 text-white dark:text-[#111111] text-xs font-bold shrink-0 cursor-pointer transition-colors"
                >
                  Search <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Button>
              </motion.form>

              {/* Dual Role CTAs + Protection Links */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.2 }}
                className="flex flex-wrap lg:flex-nowrap items-center gap-2 pt-1"
              >
                {!user && (
                  <>
                    <Link to="/register?role=brand" className="shrink-0">
                      <Button size="sm" className="rounded-full bg-[#BC1224] hover:bg-[#7A2010] dark:bg-[#7A2010] dark:hover:bg-[#5E170B] border-0 text-white text-[11px] font-bold h-8 px-3.5 whitespace-nowrap cursor-pointer">
                        I'm a brand <ArrowRight className="ml-1 h-3 w-3" />
                      </Button>
                    </Link>
                    <Link to="/register?role=creator" className="shrink-0">
                      <Button size="sm" variant="outline" className="rounded-full border-[#111111]/20 dark:border-border bg-white/80 dark:bg-card text-foreground text-[11px] font-bold h-8 px-3.5 whitespace-nowrap cursor-pointer">
                        I'm an influencer
                      </Button>
                    </Link>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => navigate("/protection-info", { state: { type: "creator" } })}
                  className="inline-flex items-center gap-1 rounded-full border border-[#111111]/15 dark:border-border bg-white/80 dark:bg-card px-3 h-8 text-[11px] font-semibold text-[#2C2C2C] dark:text-muted-foreground hover:text-[#111111] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Wallet className="h-3 w-3 text-[#E89609]" />
                  <span>How do I get paid?</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/protection-info", { state: { type: "brand" } })}
                  className="inline-flex items-center gap-1 rounded-full border border-[#111111]/15 dark:border-border bg-white/80 dark:bg-card px-3 h-8 text-[11px] font-semibold text-[#2C2C2C] dark:text-muted-foreground hover:text-[#111111] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Shield className="h-3 w-3 text-[#BC1224]" />
                  <span>Money protection</span>
                </button>
              </motion.div>
            </div>

            {/* RIGHT COLUMN: BAUHAUS EDITORIAL ILLUSTRATION */}
            <div className="lg:col-span-6 flex items-end justify-center lg:justify-end">
              <HeroEditorialArt hideSpotlight className="w-full max-w-[340px] sm:max-w-[460px] lg:max-w-[540px] mx-auto lg:ml-auto lg:mr-0 h-auto" />
            </div>
          </div>
          </div>
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* BOTTOM HERO EDITORIAL STRIP: WHAT YOU CAN DO + HOW IT WORKS TIMELINE */}
          <div className="border-t border-[#111111]/15 dark:border-white/15 py-5 sm:py-7 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-center">
            {/* For Brands */}
            <div
              onClick={() => navigate("/browse?role=creator")}
              className="lg:col-span-4 flex items-center justify-between gap-3 lg:pr-6 lg:border-r lg:border-[#111111]/15 dark:lg:border-white/15 cursor-pointer group"
            >
              <div className="flex items-center gap-2 min-w-0">
                <div className="shrink-0">
                  <span className="text-xs sm:text-[13px] font-bold uppercase tracking-[0.16em] text-[#2C2C2C] dark:text-white/60 block mb-0.5">
                    What You Can Do
                  </span>
                  <img
                    src={laptopImg}
                    alt="For Brands"
                    className="w-32 h-28 sm:w-40 sm:h-32 lg:w-48 lg:h-36 object-contain scale-[1.18] mix-blend-multiply dark:mix-blend-normal group-hover:scale-[1.24] transition-transform"
                  />
                </div>
                <div className="min-w-0">
                  <div className="inline-block">
                    <h3 className="font-display text-base sm:text-lg font-extrabold uppercase tracking-wide text-[#111111] dark:text-white group-hover:text-[#BC1224] transition-colors">
                      For Brands
                    </h3>
                    <motion.div
                      animate={{ scaleX: [0.25, 1, 0.25] }}
                      transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                      className="h-0.5 w-full origin-left bg-[#BC1224] my-1"
                    />
                  </div>
                  <p className="text-[13px] sm:text-sm text-[#2C2C2C] dark:text-white/75 leading-snug">
                    Find the right creators, launch campaigns, and bring ideas to life.
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-[#111111]/60 dark:text-white/60 lg:hidden shrink-0 group-hover:translate-x-0.5 transition-transform" />
            </div>

            {/* For Creators */}
            <div
              onClick={() => navigate("/how-it-works?role=creator")}
              className="lg:col-span-4 flex items-center justify-between gap-3 pt-4 border-t border-[#111111]/12 dark:border-white/12 lg:pt-0 lg:border-t-0 lg:pr-6 lg:border-r lg:border-[#111111]/15 dark:lg:border-white/15 cursor-pointer group"
            >
              <div className="flex items-center gap-2 min-w-0">
                <img
                  src={cameraImg}
                  alt="For Creators"
                  className="w-32 h-28 sm:w-40 sm:h-32 lg:w-48 lg:h-36 shrink-0 object-contain scale-[1.18] mix-blend-multiply dark:mix-blend-normal group-hover:scale-[1.24] transition-transform"
                />
                <div className="min-w-0">
                  <div className="inline-block">
                    <h3 className="font-display text-base sm:text-lg font-extrabold uppercase tracking-wide text-[#111111] dark:text-white group-hover:text-[#BC1224] transition-colors">
                      For Creators
                    </h3>
                    <motion.div
                      animate={{ scaleX: [0.25, 1, 0.25] }}
                      transition={{ duration: 2.2, delay: 0.25, repeat: Infinity, ease: "easeInOut" }}
                      className="h-0.5 w-full origin-left bg-[#BC1224] my-1"
                    />
                  </div>
                  <p className="text-[13px] sm:text-sm text-[#2C2C2C] dark:text-white/75 leading-snug">
                    Showcase your work, explore opportunities, and collaborate with leading brands.
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-[#111111]/60 dark:text-white/60 lg:hidden shrink-0 group-hover:translate-x-0.5 transition-transform" />
            </div>

            {/* How It Works Mini Timeline */}
            <div className="lg:col-span-4 pt-4 border-t border-[#111111]/12 dark:border-white/12 lg:pt-0 lg:border-t-0">
              <div className="inline-block mb-3.5">
                <span className="text-xs sm:text-sm font-bold uppercase tracking-[0.18em] text-[#111111] dark:text-white block">
                  How It Works
                </span>
                <motion.div
                  animate={{ scaleX: [0.25, 1, 0.25] }}
                  transition={{ duration: 2.2, delay: 0.5, repeat: Infinity, ease: "easeInOut" }}
                  className="h-[2.5px] w-full origin-left bg-[#BC1224] mt-1"
                />
              </div>
              <div className="flex items-start justify-between">
                {["Discover", "Connect", "Negotiate", "Create", "Review", "Approve\nComplete"].map((step, idx, arr) => (
                  <div key={step} className="contents">
                    <motion.div
                      whileHover={{ y: -2 }}
                      transition={{ type: "spring", stiffness: 360, damping: 20 }}
                      onClick={() => navigate("/how-it-works")}
                      className="relative z-10 flex flex-col items-center text-center gap-1.5 shrink-0 group cursor-pointer"
                    >
                      <span className="h-3 w-3 rounded-full bg-[#111111] dark:bg-[#E89609] transition-all duration-200 group-hover:scale-125 group-hover:bg-[#BC1224] dark:group-hover:bg-[#E89609] group-hover:ring-4 group-hover:ring-[#BC1224]/20 dark:group-hover:ring-[#E89609]/25" />
                      <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-tight text-[#111111] dark:text-white/85 group-hover:text-[#BC1224] dark:group-hover:text-[#E89609] transition-colors whitespace-pre-line leading-tight">
                        {step}
                      </span>
                    </motion.div>
                    {idx < arr.length - 1 && (
                      <div className="relative flex-1 flex items-center justify-center mt-[5px] -mx-1">
                        <div className="h-[1.5px] w-full bg-[#111111] dark:bg-white/50" />
                        <svg
                          viewBox="0 0 8 8"
                          className="absolute h-2.5 w-2.5 fill-[#111111] dark:fill-[#E89609]"
                          aria-hidden="true"
                        >
                          <path d="M1 0.5L7 4L1 7.5L2.6 4Z" />
                        </svg>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM HERO STRIP: READY TO COLLABORATE? (FULL-WIDTH CORNER WAVES) */}
        <div className="relative w-full border-t border-[#111111]/15 dark:border-white/15 py-6 sm:py-7 overflow-hidden">
          <div className="pointer-events-none hidden sm:block absolute -left-10 -bottom-10 h-28 w-44 rounded-tr-full bg-[#BC1224]" />
          <div className="pointer-events-none hidden sm:block absolute -right-10 -bottom-10 h-28 w-44 rounded-tl-full bg-[#E89609]" />

          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
            <span className="font-editorial-italic text-2xl sm:text-3xl text-[#111111] dark:text-white">
              Ready to collaborate?
            </span>
            <div className="flex items-center gap-3">
              <Link to={!user ? "/register?role=brand" : "/browse?role=creator"}>
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-full border-[#111111]/55 dark:border-white/30 bg-transparent text-[#111111] dark:text-white text-xs font-semibold h-9 px-6 hover:bg-black/5 cursor-pointer"
                >
                  I&apos;m a Brand
                </Button>
              </Link>
              <Link to={!user ? "/register?role=creator" : "/browse?role=brand"}>
                <Button
                  size="sm"
                  className="rounded-full bg-[#BC1224] hover:bg-[#7A2010] dark:bg-[#7A2010] dark:hover:bg-[#5E170B] border-0 text-white text-xs font-semibold h-9 px-6 cursor-pointer"
                >
                  I&apos;m a Creator
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* =========================
          SECTION 1: BROWSE BY CATEGORY (INTERACTIVE SLIDER)
      ========================= */}
      <section
        className="py-8 sm:py-10"
        onMouseEnter={() => setCategoriesHovered(true)}
        onMouseLeave={() => setCategoriesHovered(false)}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-end justify-between gap-4 mb-6"
          >
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                {profile?.role === "creator" ? "Find brands by" : "Find creators by"}{" "}
                <span className="font-editorial-italic text-[1.12em] text-[#BC1224] dark:text-[#E89609]">category</span>
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {profile?.role === "creator"
                  ? "Verified brands grouped by industry—pick a niche to explore."
                  : "Verified creators grouped by niche—pick a lane to explore."}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Link
                to={profile?.role === "creator" ? "/browse?role=brand" : "/categories"}
                className="group inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-xs font-bold text-foreground hover:bg-muted/50 hover:-translate-y-0.5 transition-all whitespace-nowrap"
              >
                <span>View all</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </motion.div>

          <div className="relative">
            <motion.button
              type="button"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                const el = categoriesScrollRef.current;
                if (!el) return;
                if (el.scrollLeft <= 10) {
                  el.scrollLeft += el.scrollWidth / 2;
                }
                el.scrollBy({ left: -280, behavior: "smooth" });
              }}
              aria-label="Previous categories"
              className="hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-full bg-white dark:bg-[#1E1E1E] border border-[#E6DACD] dark:border-white/15 text-[#111111] dark:text-white shadow-md hover:border-primary/50 hover:text-primary transition-colors cursor-pointer absolute -left-5 top-1/2 -translate-y-1/2 z-20"
            >
              <ArrowLeft className="h-4 w-4" />
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                const el = categoriesScrollRef.current;
                if (!el) return;
                const half = el.scrollWidth / 2;
                if (half > 0 && el.scrollLeft >= half - 10) {
                  el.scrollLeft -= half;
                }
                el.scrollBy({ left: 280, behavior: "smooth" });
              }}
              aria-label="Next categories"
              className="hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-full bg-white dark:bg-[#1E1E1E] border border-[#E6DACD] dark:border-white/15 text-[#111111] dark:text-white shadow-md hover:border-primary/50 hover:text-primary transition-colors cursor-pointer absolute -right-5 top-1/2 -translate-y-1/2 z-20"
            >
              <ArrowRight className="h-4 w-4" />
            </motion.button>

            <div
              ref={categoriesScrollRef}
              className="flex gap-3.5 overflow-x-auto py-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            >
              {[...categories, ...categories].map((c, i) => {
                const meta = CATEGORY_METADATA[c.name] || {};
                const IconComp = meta.icon || getCategoryIcon(c.name);
                const isCreatorViewer = profile?.role === "creator";
                const itemCount = (isCreatorViewer ? liveBrands || [] : liveCreators || []).filter((p) => {
                  if (isTestOrDummyProfile(p)) return false;
                  return (p.category || "").toLowerCase().includes(c.name.toLowerCase());
                }).length;

                return (
                  <motion.div
                    key={`${c.name}-${i}`}
                    whileHover={{ y: -4 }}
                    transition={{ type: "spring", stiffness: 320, damping: 22 }}
                    className="shrink-0 w-[72%] sm:w-[31%] lg:w-[19%]"
                  >
                    <Link
                      to={
                        isCreatorViewer
                          ? `/browse?role=brand&category=${encodeURIComponent(c.name)}`
                          : `/browse?category=${encodeURIComponent(c.name)}`
                      }
                      className="group flex items-center justify-between gap-2.5 p-3.5 rounded-[10px] bg-[#F6ECE3]/80 dark:bg-[#1A1A1A] hover:bg-[#F6ECE3] dark:hover:bg-[#222222] border border-[#E6DACD] dark:border-border/80 hover:border-primary/60 transition-all"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="inline-flex items-center justify-center w-9 h-9 rounded-full shrink-0 bg-white dark:bg-[#2A2A2A] border border-[#E6DACD] dark:border-border text-[#111111] dark:text-[#FDFDFD] transition-transform duration-300 group-hover:scale-110">
                          <IconComp className="h-4 w-4" strokeWidth={2} />
                        </span>
                        <div className="min-w-0">
                          <p className="font-display text-sm font-bold text-foreground truncate">
                            {c.name}
                          </p>
                          <p className={cn("text-[11px] font-medium truncate", itemCount > 0 ? "text-foreground/75" : "text-muted-foreground")}>
                            {itemCount > 0
                              ? `${itemCount} ${
                                  isCreatorViewer
                                    ? itemCount === 1
                                      ? "brand"
                                      : "brands"
                                    : itemCount === 1
                                    ? "creator"
                                    : "creators"
                                }`
                              : "Coming soon"}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* =========================
          SECTION 2: RECENT & NEW CAMPAIGNS (INTERACTIVE SPOTLIGHT SLIDER)
      ========================= */}
      <section
        className="py-8 sm:py-10"
        onMouseEnter={() => setCampaignsHovered(true)}
        onMouseLeave={() => setCampaignsHovered(false)}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 border-t border-border/60">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                Recent & New{" "}
                <span className="font-editorial-italic text-[1.12em] text-[#BC1224] dark:text-[#E89609]">Campaigns</span>
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Active paid deals and barter collaboration briefs posted by verified brands.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {profile?.role === "creator" && (
                <div className="inline-flex items-center p-1 rounded-full bg-muted/50 border border-border">
                  <button
                    type="button"
                    onClick={() => setCampaignFilter("my_category")}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-all cursor-pointer ${
                      campaignFilter === "my_category"
                        ? "gradient-sunset text-white "
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    My Category
                  </button>
                  <button
                    type="button"
                    onClick={() => setCampaignFilter("all")}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-all cursor-pointer ${
                      campaignFilter === "all"
                        ? "gradient-sunset text-white "
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    All
                  </button>
                </div>
              )}
              {featuredCampaigns.length > 1 && (
                <>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => campaignsApi?.scrollPrev()}
                    aria-label="Previous campaign"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-foreground hover:border-primary/50 hover:text-primary transition-colors cursor-pointer "
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </motion.button>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => campaignsApi?.scrollNext()}
                    aria-label="Next campaign"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-foreground hover:border-primary/50 hover:text-primary transition-colors cursor-pointer "
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </motion.button>
                </>
              )}
              <Link
                to="/dashboard/creator?tab=campaigns"
                className="group inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-xs font-bold text-foreground hover:bg-muted/50 hover:-translate-y-0.5 transition-all whitespace-nowrap"
              >
                <span>Explore all</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          {featuredCampaigns.length === 0 ? (
            <div className="rounded-[10px] border border-border bg-card/50 p-8 text-center">
              <p className="text-sm text-muted-foreground">
                {profile?.role === "creator" && campaignFilter === "my_category"
                  ? "No campaigns found for your selected category yet."
                  : "No active open campaigns right now. Check back soon!"}
              </p>
              {profile?.role === "creator" && campaignFilter === "my_category" && (
                <button
                  type="button"
                  onClick={() => setCampaignFilter("all")}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full gradient-sunset px-4 py-1.5 text-xs font-bold text-white cursor-pointer"
                >
                  View All Campaigns
                </button>
              )}
            </div>
          ) : (
            <Carousel
              setApi={setCampaignsApi}
              opts={{ align: "start", loop: featuredCampaigns.length > 1 }}
              className="w-full"
            >
              <CarouselContent className="-ml-4 py-1">
                {featuredCampaigns.map((camp) => {
                  const isBarter = /barter/i.test(`${camp.budget || ""} ${camp.description || ""}`);
                  const brandInitial = String(camp.brandName || camp.title || "P").charAt(0).toUpperCase();
                  return (
                    <CarouselItem key={camp._id || camp.id} className="pl-4 basis-full">
                      <motion.article
                        whileHover={{ y: -2 }}
                        transition={{ type: "spring", stiffness: 300, damping: 24 }}
                        onClick={() => setSelectedCampaignDetail(camp)}
                        className="rounded-[10px] bg-card border border-border/80 hover:border-primary/40 p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center transition-all cursor-pointer"
                      >
                        <div className="lg:col-span-8 flex flex-col gap-2.5">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-foreground text-background font-display text-sm font-bold shrink-0">
                              {brandInitial}
                            </span>
                            <div className="min-w-0">
                              <h3 className="font-display text-base sm:text-lg font-bold text-foreground truncate">
                                {camp.title}
                              </h3>
                              <p className="text-xs text-muted-foreground truncate">
                                {camp.location || "Pan India"} · {camp.category || "Campaign"}
                              </p>
                            </div>
                            <span className="text-[11px] font-bold text-[#E89609]">
                              {isBarter ? "Barter + Paid" : "Paid Campaign"}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 max-w-2xl">
                            {camp.description || "Explore deliverables and submit your application."}
                          </p>
                        </div>

                        <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 lg:border-l lg:border-border/70 lg:pl-6">
                          <div className="lg:text-right">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                              Creator Payout
                            </p>
                            <p className="font-display text-lg sm:text-xl font-extrabold text-[#E89609] tabular-nums">
                              {camp.minBudgetPerCreator > 0 && camp.maxBudgetPerCreator > 0
                                ? `₹${Number(camp.minBudgetPerCreator).toLocaleString("en-IN")} – ₹${Number(camp.maxBudgetPerCreator).toLocaleString("en-IN")}`
                                : camp.budget || `₹${Number(camp.totalBudget || 0).toLocaleString("en-IN")}`}
                            </p>
                          </div>
                          <Button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!user) setShowCreatorSignupModal(true);
                              else if (profile?.role === "creator") navigate("/dashboard/creator?tab=campaigns");
                              else navigate("/dashboard/brand?tab=campaigns");
                            }}
                            className="rounded-full gradient-sunset border-0 text-white font-bold text-xs px-5 h-9 hover:-translate-y-0.5 transition-transform cursor-pointer"
                          >
                            {profile?.role === "creator" ? "Apply to campaign" : "View campaign"}
                            <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </motion.article>
                    </CarouselItem>
                  );
                })}
              </CarouselContent>
            </Carousel>
          )}
        </div>
      </section>

      {/* =========================
          PRAVIXO FLOW — INTERACTIVE ROLE SWITCHER (MIRAO HOW IT WORKS)
      ========================= */}
      <section className="relative w-full overflow-hidden py-14 sm:py-16">
        {/* Decorative Bauhaus shapes attached directly to website sides */}
        <div className="pointer-events-none hidden md:block">
          <div className="absolute -left-10 top-1/2 -translate-y-8 h-28 w-20 rounded-r-full bg-[#BC1224]" />
          <div className="absolute left-0 top-1/2 translate-y-16 h-14 w-10 bg-[#E89609]" />
          <div className="absolute -right-10 top-1/2 -translate-y-10 h-28 w-20 rounded-l-full bg-[#111111] dark:bg-white/15" />
          <div className="absolute right-0 top-1/2 translate-y-14 h-14 w-10 bg-[#E89609]" />
          <div className="absolute -left-8 -bottom-10 h-24 w-32 rounded-tr-full bg-[#111111] dark:bg-white/10" />
          <div className="absolute left-20 bottom-4 h-7 w-7 rounded-full bg-[#BC1224]" />
          <div className="absolute -right-8 -bottom-10 h-24 w-32 rounded-tl-full bg-[#E89609]" />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
        >
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-primary mb-3">
            <PravixoMark className="h-3.5 w-auto" /> How It Works
          </span>
          <h2 className="font-display text-3xl font-semibold sm:text-4xl text-foreground">
            How Pravixo{" "}
            <span className="font-editorial-italic text-[1.12em] text-[#BC1224] dark:text-[#E89609]">Works</span>
          </h2>
          <p className="mt-2 text-sm sm:text-base text-muted-foreground">
            Secure. Transparent. Trusted — tailored workflows for both creators and brands.
          </p>

          <div className="mt-5 inline-flex items-center p-1 rounded-full bg-card border border-border">
            <button
              type="button"
              onClick={() => setHowItWorksTab("creator")}
              className={cn(
                "px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer",
                howItWorksTab === "creator"
                  ? "gradient-sunset text-white "
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              For Creators
            </button>
            <button
              type="button"
              onClick={() => setHowItWorksTab("brand")}
              className={cn(
                "px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer",
                howItWorksTab === "brand"
                  ? "gradient-sunset text-white "
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              For Brands
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={howItWorksTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10"
          >
            {(howItWorksTab === "creator"
              ? [
                  { num: "01", title: "Build Your Media Kit", desc: "Connect social handles & showcase real followers and reels." },
                  { num: "02", title: "Review & Negotiate", desc: "See exact net payout (-20% fee) and revise terms in chat." },
                  { num: "03", title: "Work Under Escrow", desc: "Start creating only after the brand funds Pravixo Escrow." },
                  { num: "04", title: "Get Paid in 24h", desc: "Submit deliverables and receive payout within 24 hours." },
                ]
              : [
                  { num: "01", title: "Discover & Invite", desc: "Filter verified creators by niche, location, and real reach." },
                  { num: "02", title: "Send Structured Brief", desc: "Set onsite/remote mode, deliverables, deadline, and budget." },
                  { num: "03", title: "Fund Escrow Safely", desc: "Your money stays protected until all deliverables are shared." },
                  { num: "04", title: "Approve & Download", desc: "Review submissions and download final assets in one click." },
                ]
            ).map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                whileHover={{ y: -4 }}
                className="rounded-[10px] border border-[#E89609]/25 bg-card p-5 transition-colors hover:border-[#BC1224]/45 dark:hover:border-[#E89609]/60"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#E89609] text-[#111111] font-display text-xs font-bold mb-3">
                  {step.num}
                </span>
                <h3 className="font-display text-sm sm:text-base font-bold text-foreground">
                  {step.title}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  {step.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>

        {user ? (
          <div className="mt-8 text-center">
            <Link
              to={`/how-it-works?role=${profile?.role === "brand" ? "brand" : howItWorksTab}`}
              className="inline-flex items-center gap-2 rounded-full bg-[#BC1224] hover:bg-[#9E0F1E] dark:bg-[#E89609] dark:hover:bg-[#D18406] px-6 py-2.5 text-xs sm:text-sm font-bold text-white dark:text-[#111111] transition-colors"
            >
              <span>Get Full Information</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
        <>
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-8 lg:gap-10 items-center">
          {/* FOR CREATORS */}
          <div className="lg:justify-self-start">
            <div className="inline-block mb-4">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#BC1224] dark:text-[#E89609]">
                FOR CREATORS
              </h3>
              <motion.div
                animate={{ scaleX: [0.25, 1, 0.25] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                className="mt-1.5 h-[2.5px] w-full origin-left bg-[#BC1224] dark:bg-[#E89609]"
              />
            </div>
            <ul className="space-y-2 text-xs text-muted-foreground">
              {[
                "Register for free",
                "Create your profile (niche, platforms, portfolio)",
                "Discover opportunities (paid / barter)",
                "Apply or receive offers",
                "Negotiate (rates, deliverables, timeline)",
                "Accept collaboration & submit content",
                "Revisions (up to 2) and get approval",
                "Receive payment (as per agreed terms)",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 transition-all duration-200 hover:translate-x-1 hover:text-foreground">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#BC1224] dark:bg-[#E89609] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* CENTER CONNECTING ILLUSTRATION */}
          <div className="flex flex-col items-center justify-center py-4">
            <motion.div
              whileHover="hovered"
              initial="rest"
              animate="rest"
              className="group relative flex flex-col items-center justify-center cursor-pointer select-none"
            >
              <svg
                viewBox="0 0 320 120"
                className="w-80 sm:w-96 lg:w-full max-w-[380px] h-auto overflow-visible"
                aria-hidden="true"
              >
                {/* Left smooth dotted S-curve (flowing inward) */}
                <motion.path
                  d="M6 42 C42 42, 46 92, 82 92"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeDasharray="4 5"
                  animate={{ strokeDashoffset: [0, -18] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
                  className="text-foreground/45 group-hover:text-[#111111] dark:group-hover:text-[#FDFDFD] transition-colors duration-300"
                />

                {/* Right smooth dotted S-curve (flowing inward) */}
                <motion.path
                  d="M314 42 C278 42, 274 92, 238 92"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeDasharray="4 5"
                  animate={{ strokeDashoffset: [0, -18] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
                  className="text-foreground/45 group-hover:text-[#BC1224] transition-colors duration-300"
                />

                {/* Thin horizontal connecting line between both figures */}
                <line
                  x1="132"
                  y1="72"
                  x2="188"
                  y2="72"
                  className="stroke-[#111111] dark:stroke-[#FDFDFD]"
                  strokeWidth="1.5"
                />

                {/* LEFT: Creator Figure (Quarter-circle, Black in light mode, White in dark mode) */}
                <motion.g
                  variants={{
                    rest: { x: 0 },
                    hovered: { x: 4 },
                  }}
                  transition={{ type: "spring", stiffness: 280, damping: 18 }}
                >
                  <circle cx="118" cy="40" r="14" className="fill-[#111111] dark:fill-[#FDFDFD]" />
                  <path
                    d="M132 58 L132 94 L96 94 A36 36 0 0 1 132 58 Z"
                    className="fill-[#111111] dark:fill-[#FDFDFD]"
                  />
                </motion.g>

                {/* RIGHT: Brand Figure (Quarter-circle, Red) */}
                <motion.g
                  variants={{
                    rest: { x: 0 },
                    hovered: { x: -4 },
                  }}
                  transition={{ type: "spring", stiffness: 280, damping: 18 }}
                >
                  <circle cx="202" cy="40" r="14" fill="#BC1224" />
                  <path
                    d="M188 58 L188 94 L224 94 A36 36 0 0 0 188 58 Z"
                    fill="#BC1224"
                  />
                </motion.g>

                {/* CENTER 4-POINT STAR */}
                <motion.path
                  d="M160 58 L163.5 68.5 L174 72 L163.5 75.5 L160 86 L156.5 75.5 L146 72 L156.5 68.5 Z"
                  className="fill-[#111111] dark:fill-[#E89609]"
                  variants={{
                    rest: { scale: 1, rotate: 0 },
                    hovered: { scale: 1.2, rotate: 18 },
                  }}
                  style={{ transformOrigin: "160px 72px" }}
                  transition={{ type: "spring", stiffness: 320, damping: 15 }}
                />
              </svg>
            </motion.div>
          </div>

          {/* FOR BRANDS */}
          <div className="lg:justify-self-end">
            <div className="inline-block mb-4">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#BC1224] dark:text-[#E89609]">
                FOR BRANDS
              </h3>
              <motion.div
                animate={{ scaleX: [0.25, 1, 0.25] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                className="mt-1.5 h-[2.5px] w-full origin-left bg-[#BC1224] dark:bg-[#E89609]"
              />
            </div>
            <ul className="space-y-2 text-xs text-muted-foreground">
              {[
                "Register",
                "Create brand profile (industry, brief, goals)",
                "Discover creators",
                "Post a campaign or send an offer",
                "Shortlist & select creator",
                "Negotiate terms",
                "Fund collaboration (escrow / advance)",
                "Review content & approve deliverables",
                "Complete campaign",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 transition-all duration-200 hover:translate-x-1 hover:text-foreground">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#BC1224] dark:bg-[#E89609] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 1-8 STEP TIMELINE */}
        <div className="mt-12 pt-4">
          <div className="relative grid grid-cols-4 sm:grid-cols-8 gap-y-6 gap-x-2">
            <div className="hidden sm:block absolute top-4 left-[6%] right-[6%] h-[1.5px] bg-foreground/20 pointer-events-none" />
            {[
              { label: "DISCOVER", tip: "Browse creators & briefs" },
              { label: "CONNECT", tip: "Send or accept invite" },
              { label: "NEGOTIATE", tip: "Lock rates & timeline" },
              { label: "CONFIRM", tip: "Sign terms & fund escrow" },
              { label: "CREATE", tip: "Shoot & upload content" },
              { label: "REVIEW", tip: "Preview & up to 2 edits" },
              { label: "APPROVE", tip: "Confirm final assets" },
              { label: "COMPLETE", tip: "Unlock & 24h payout" },
            ].map((step, idx) => (
              <motion.div
                key={step.label}
                whileHover={{ y: -3 }}
                transition={{ type: "spring", stiffness: 360, damping: 20 }}
                onClick={() => navigate(`/how-it-works?role=${howItWorksTab}`)}
                className="relative z-10 flex flex-col items-center text-center gap-2 group cursor-pointer"
              >
                {/* Black hover tooltip related to the step */}
                <div className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#111111] dark:bg-[#FDFDFD] px-2.5 py-1 text-[10px] font-semibold text-white dark:text-[#111111] opacity-0 translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0 z-20">
                  {step.tip}
                </div>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#BC1224] dark:border-[#E89609] bg-background text-xs font-bold text-[#BC1224] dark:text-[#E89609] transition-all duration-200 group-hover:scale-110 group-hover:bg-[#BC1224] group-hover:text-white group-hover:ring-4 group-hover:ring-[#BC1224]/20 dark:group-hover:border-[#E89609] dark:group-hover:bg-[#E89609] dark:group-hover:text-[#111111] dark:group-hover:ring-[#E89609]/25">
                  {idx + 1}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-foreground transition-colors group-hover:text-[#BC1224] dark:group-hover:text-[#E89609]">
                  {step.label}
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* TYPES OF COLLABORATIONS & KEY DETAILS */}
        <div className="mt-12 pt-8 border-t border-foreground/15 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: TYPES OF COLLABORATIONS */}
          <div className="lg:col-span-6">
            <h3 className="font-display text-sm sm:text-base font-extrabold uppercase tracking-wider text-foreground mb-4">
              TYPES OF COLLABORATIONS
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <motion.div
                whileHover={{ y: -3 }}
                className="rounded-[10px] border border-foreground/15 bg-card/60 p-4 flex items-start gap-3.5 transition-colors hover:border-[#BC1224]/45 dark:hover:border-[#E89609]/50"
              >
                <svg viewBox="0 0 44 32" className="w-10 h-8 shrink-0 mt-0.5" aria-hidden="true">
                  <circle cx="15" cy="16" r="11" className="fill-[#111111] dark:fill-[#FDFDFD]" />
                  <circle cx="29" cy="16" r="11" fill="#BC1224" opacity="0.92" />
                </svg>
                <div>
                  <h4 className="font-display text-sm font-bold text-foreground">
                    Paid Collaboration
                  </h4>
                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                    Brand pays creator for agreed deliverables. Pravixo charges the creator a 20% platform fee.
                  </p>
                </div>
              </motion.div>

              <motion.div
                whileHover={{ y: -3 }}
                className="rounded-[10px] border border-foreground/15 bg-card/60 p-4 flex items-start gap-3.5 transition-colors hover:border-[#E89609]/60"
              >
                <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0 mt-0.5" aria-hidden="true">
                  <path d="M20 4 A16 16 0 0 0 20 36 Z" className="fill-[#111111] dark:fill-[#FDFDFD]" />
                  <path d="M20 20 L20 36 A16 16 0 0 0 36 20 Z" fill="#E89609" />
                </svg>
                <div>
                  <h4 className="font-display text-sm font-bold text-foreground">
                    Barter Collaboration
                  </h4>
                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                    Creator receives products/services. Brand pays a ₹499 Pravixo platform fee.
                  </p>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Right: KEY DETAILS */}
          <div className="lg:col-span-6 lg:border-l lg:border-foreground/15 lg:pl-8">
            <h3 className="font-display text-sm sm:text-base font-extrabold uppercase tracking-wider text-foreground mb-4">
              KEY DETAILS
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-foreground/15">
              {[
                { icon: Handshake, label: "Direct\nNegotiation" },
                { icon: ClipboardCheck, label: "Clear\nDeliverables" },
                { icon: RefreshCw, label: "Up to 2\nRevisions" },
                { icon: ShieldCheck, label: "Secure\nPayment" },
                { icon: Layers, label: "Paid &\nBarter\nOptions" },
              ].map((detail) => {
                const IconComp = detail.icon;
                return (
                  <motion.div
                    key={detail.label}
                    whileHover={{ y: -2 }}
                    className="flex flex-col items-center justify-center text-center px-2 py-3 rounded-lg transition-colors duration-200 hover:bg-[#BC1224] dark:hover:bg-[#E89609] group cursor-pointer"
                  >
                    <IconComp className="h-7 w-7 text-[#BC1224] dark:text-[#E89609] stroke-[1.6] transition-all duration-200 group-hover:scale-110 group-hover:text-white dark:group-hover:text-[#111111]" />
                    <span className="mt-2.5 text-[11px] font-semibold text-foreground/90 whitespace-pre-line leading-tight transition-colors duration-200 group-hover:text-white dark:group-hover:text-[#111111]">
                      {detail.label}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
        </>
        )}
        </motion.div>
      </section>

      {/* =========================
          SECTION 3: FEATURED BRANDS (INTERACTIVE SLIDER)
      ========================= */}
      <section
        className="py-8 sm:py-10"
        onMouseEnter={() => setBrandsHovered(true)}
        onMouseLeave={() => setBrandsHovered(false)}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 border-t border-border/60">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                Featured{" "}
                <span className="font-editorial-italic text-[1.12em] text-[#BC1224] dark:text-[#E89609]">brands</span>
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Vetted brands actively hiring creators this week.
              </p>
            </div>
            <Link
              to="/browse?role=brand"
              className="group inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-xs font-bold text-foreground hover:bg-muted/50 transition-all whitespace-nowrap shrink-0"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="relative group/rail">
            <button
              type="button"
              onClick={() => brandsApi?.scrollPrev()}
              aria-label="Previous brands"
              className="flex absolute left-1 sm:-left-3 lg:-left-5 top-1/2 -translate-y-1/2 z-20 h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-border bg-card/95 backdrop-blur-sm text-foreground shadow-sm hover:border-primary hover:text-primary hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => brandsApi?.scrollNext()}
              aria-label="Next brands"
              className="flex absolute right-1 sm:-right-3 lg:-right-5 top-1/2 -translate-y-1/2 z-20 h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-border bg-card/95 backdrop-blur-sm text-foreground shadow-sm hover:border-primary hover:text-primary hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
            </button>

            <Carousel
              setApi={setBrandsApi}
              opts={{ align: "start", loop: true, slidesToScroll: 1, dragFree: true }}
              className="w-full touch-pan-y"
            >
              <CarouselContent className="-ml-3 py-2">
                {featuredBrands.map((brand) => (
                  <CarouselItem key={brand.id} className="pl-3 basis-[74%] sm:basis-[44%] md:basis-[30%] lg:basis-[22.5%]">
                    <motion.div
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      whileHover={{ scale: 1.05, y: -4 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: "spring", stiffness: 320, damping: 24 }}
                      onClick={() => handleProfileCardClick(brand.id, brand.role)}
                      className="relative hover:z-20 group flex flex-col gap-2.5 rounded-[10px] border border-border/70 bg-card p-2.5 hover:border-primary/60 transition-colors cursor-pointer h-full"
                    >
                    <div className="relative h-44 w-full rounded-[8px] overflow-hidden bg-muted/60">
                      {brand.hasRealCover ? (
                        <img
                          src={brand.cover}
                          alt={brand.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-primary/10 via-pink-500/10 to-violet-500/15 flex items-center justify-center">
                          <img
                            src={brand.avatar}
                            alt={brand.name}
                            className="h-20 w-20 rounded-[10px] object-cover border-2 border-background transition-transform duration-500 group-hover:scale-105"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = getGenderAvatar(brand.name, brand.gender, "brand");
                            }}
                          />
                        </div>
                      )}
                    </div>
                    <div className="flex items-start justify-between gap-2 px-1">
                      <div className="min-w-0">
                        <h3 className="font-display text-base font-bold text-foreground group-hover:text-primary transition-colors truncate flex items-center gap-1.5">
                          {brand.name}
                          {brand.verificationStatus === "verified" && (
                            <ShieldCheck className="h-3.5 w-3.5 text-primary shrink-0" />
                          )}
                        </h3>
                        <p className="text-xs text-muted-foreground truncate">
                          {brand.category || "Brand"} {brand.location ? `· ${brand.location}` : ""}
                        </p>
                      </div>
                      {Number(brand.rating) > 0 && Number(brand.reviewsCount) > 0 && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-foreground shrink-0">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {Number(brand.rating).toFixed(1)}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between pt-2.5 px-1 border-t border-border/60 mt-auto">
                      <span className="text-xs font-bold text-primary tabular-nums">
                        {brand.startingPrice > 0 ? `From ₹${Number(brand.startingPrice).toLocaleString("en-IN")}` : "Open Budget"}
                      </span>
                      {brand.isBarterAllowed ? (
                        <span className="text-[11px] font-bold text-[#E89609]">
                          Barter
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold text-muted-foreground bg-muted/60 px-2.5 py-0.5 rounded-full truncate max-w-[120px]">
                          {brand.category || "Paid"}
                        </span>
                      )}
                    </div>
                  </motion.div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
          </div>
        </div>
      </section>

      {/* =========================
          SECTION 4: FEATURED CREATORS (NETFLIX RAIL SLIDER)
      ========================= */}
      <section
        className="py-8 sm:py-10 pb-14"
        onMouseEnter={() => setCreatorsHovered(true)}
        onMouseLeave={() => setCreatorsHovered(false)}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 border-t border-border/60">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                Featured{" "}
                <span className="font-editorial-italic text-[1.12em] text-[#BC1224] dark:text-[#E89609]">creators</span>
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Hand-picked verified talent ready for brand collaborations.
              </p>
            </div>
            <Link
              to="/browse?role=creator"
              className="group inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-xs font-bold text-foreground hover:bg-muted/50 transition-all whitespace-nowrap shrink-0"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="relative group/rail">
            <button
              type="button"
              onClick={() => creatorsApi?.scrollPrev()}
              aria-label="Previous creators"
              className="flex absolute left-1 sm:-left-3 lg:-left-5 top-1/2 -translate-y-1/2 z-20 h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-border bg-card/95 backdrop-blur-sm text-foreground shadow-sm hover:border-primary hover:text-primary hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => creatorsApi?.scrollNext()}
              aria-label="Next creators"
              className="flex absolute right-1 sm:-right-3 lg:-right-5 top-1/2 -translate-y-1/2 z-20 h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-border bg-card/95 backdrop-blur-sm text-foreground shadow-sm hover:border-primary hover:text-primary hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
            </button>

            <Carousel
              setApi={setCreatorsApi}
              opts={{ align: "start", loop: true, slidesToScroll: 1, dragFree: true }}
              className="w-full touch-pan-y"
            >
              <CarouselContent className="-ml-3 py-2">
                {featuredCreators.map((inf) => (
                  <CarouselItem key={inf.id} className="pl-3 basis-[72%] sm:basis-[44%] md:basis-[30%] lg:basis-[22.5%]">
                    <motion.article
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      whileHover={{ scale: 1.05, y: -4 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: "spring", stiffness: 320, damping: 24 }}
                      onClick={() => handleProfileCardClick(inf.id, inf.role)}
                      className="relative hover:z-20 group flex flex-col gap-2.5 rounded-[10px] border border-border/70 bg-card p-2.5 hover:border-primary/60 transition-colors cursor-pointer h-full"
                    >
                    <div className="relative h-52 w-full rounded-[8px] overflow-hidden bg-muted/60">
                      {inf.hasRealAvatar ? (
                        <img
                          src={inf.avatar}
                          alt={inf.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = getGenderAvatar(inf.name, inf.gender, "creator");
                          }}
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-primary/10 via-pink-500/10 to-violet-500/15 flex items-center justify-center">
                          <img
                            src={inf.avatar}
                            alt={inf.name}
                            className="h-24 w-24 rounded-full object-cover border-4 border-background transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                      )}
                    </div>
                    <header className="flex items-start justify-between gap-2 px-1">
                      <div className="min-w-0">
                        <h3 className="font-display text-sm sm:text-base font-bold text-foreground group-hover:text-primary transition-colors truncate flex items-center gap-1">
                          <span>{inf.name}</span>
                          {inf.verificationStatus === "verified" && (
                            <ShieldCheck className="h-3.5 w-3.5 text-primary shrink-0" />
                          )}
                        </h3>
                        <p className="text-xs text-muted-foreground truncate">
                          {inf.handle} {inf.location ? `· ${inf.location}` : ""}
                        </p>
                      </div>
                      {Number(inf.rating) > 0 && Number(inf.reviewsCount) > 0 && (
                        <span className="text-xs font-bold text-foreground tabular-nums shrink-0 flex items-center gap-0.5">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          {Number(inf.rating).toFixed(1)}
                        </span>
                      )}
                    </header>
                    <div className="flex items-center justify-between pt-2.5 px-1 border-t border-border/60 mt-auto">
                      <span className="text-xs font-bold text-primary tabular-nums">
                        {inf.startingPrice > 0 ? `₹${Number(inf.startingPrice).toLocaleString("en-IN")}+` : "Collab"}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {Number(inf.followers) > 0 && (
                          <span className="text-[11px] font-semibold text-muted-foreground">
                            {formatFollowers(inf.followers)}
                          </span>
                        )}
                        {inf.isBarterAllowed ? (
                          <span className="text-[11px] font-bold text-[#E89609]">
                            Barter
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold text-muted-foreground bg-muted/60 px-2.5 py-0.5 rounded-full truncate max-w-[90px]">
                            {inf.category || "Creator"}
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.article>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
          </div>
        </div>
      </section>

      {/* =========================
          BENEFITS SHOWCASE — FULL-WIDTH SOLID EDITORIAL BAND (NO CARDS, NO GRADIENT)
      ========================= */}
      <section className="w-full bg-[#0F0F0F] text-[#FDFDFD] py-16 sm:py-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-white/15">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#E89609] mb-3">
                <ShieldCheck className="h-3.5 w-3.5" /> Built for Real Collaborations
              </span>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#FDFDFD]">
                Why Creators & Brands Choose Pravixo
              </h2>
            </div>
            <div className="inline-flex items-center p-1 rounded-full bg-white/10 border border-white/15 shrink-0 self-start md:self-auto">
              <button
                type="button"
                onClick={() => setBenefitsTab("creator")}
                className={cn(
                  "px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer",
                  benefitsTab === "creator" ? "bg-[#BC1224] text-[#FDFDFD]" : "text-white/75 hover:text-white"
                )}
              >
                Creator Benefits
              </button>
              <button
                type="button"
                onClick={() => setBenefitsTab("brand")}
                className={cn(
                  "px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer",
                  benefitsTab === "brand" ? "bg-[#BC1224] text-[#FDFDFD]" : "text-white/75 hover:text-white"
                )}
              >
                Brand Benefits
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={benefitsTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0 lg:divide-x lg:divide-white/15"
            >
              {(benefitsTab === "creator"
                ? [
                    { title: "Transparent Payouts", desc: "Know your exact net payout before accepting any offer." },
                    { title: "Auto Media Kit", desc: "Shareable live media kit with real follower counts." },
                    { title: "No Payment Chasing", desc: "Escrow locks funds upfront before you shoot." },
                    { title: "Barter + Paid Deals", desc: "Flexible collaboration modes with clear agreements." },
                  ]
                : [
                    { title: "Real Audience Metrics", desc: "Live-fetched public follower counts on every profile." },
                    { title: "Protected Escrow", desc: "Pay only when deliverables are submitted and approved." },
                    { title: "Onsite & Remote Modes", desc: "Exact map location, travel expense, and shoot dates." },
                    { title: "One-Click Agreements", desc: "Clear terms and deliverables locked before work starts." },
                  ]
              ).map((b, idx) => (
                <motion.div
                  key={b.title}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className={cn(
                    "pt-4 sm:pt-0 border-t border-white/15 sm:border-t-0",
                    idx === 0 ? "lg:pr-8" : idx === 3 ? "lg:pl-8" : "lg:px-8"
                  )}
                >
                  <span className="text-[11px] font-bold tracking-widest text-[#E89609] tabular-nums">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-2 font-display text-base font-bold text-[#FDFDFD]">{b.title}</h3>
                  <p className="mt-2 text-xs sm:text-sm text-white/70 leading-relaxed">{b.desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </section>

      {/* =========================
          FAQ — CLEAN EDITORIAL GALLERY TICA STYLE
      ========================= */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 border-t border-border/60">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-4 space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
                Frequently Asked Questions
              </span>
              <h2 className="font-display text-2xl sm:text-4xl font-semibold tracking-tight text-foreground">
                Questions,{" "}
                <span className="font-editorial-italic text-[1.12em] text-[#BC1224] dark:text-[#E89609]">answered.</span>
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Everything you need to know about escrow protection, creator payouts, barter deals, and campaign approvals.
              </p>
              <Link
                to="/faq"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline pt-1"
              >
                <span>View all FAQs</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="lg:col-span-8 divide-y divide-border/70 border-y border-border/70">
              {[
                {
                  q: "How does Pravixo protect payments for brands and creators?",
                  a: "Every paid collaboration is protected by Pravixo Escrow. Brands fund the deal upfront, and funds are released to the creator only after all deliverables are submitted and approved.",
                },
                {
                  q: "What is Pravixo's platform fee?",
                  a: "For paid collaborations, a 20% platform fee is deducted from the creator's payout (clearly shown before accepting any offer). For barter collaborations, brands pay a flat ₹499 Pravixo platform fee.",
                },
                {
                  q: "Can creators and brands negotiate terms before paying?",
                  a: "Yes. After accepting a connection request, both parties can review deliverables, work mode (onsite or remote), timelines, and price—and revise the offer in chat before signing the agreement.",
                },
                {
                  q: "How do onsite and barter collaborations work?",
                  a: "For onsite shoots, brands specify the exact location, shoot date/time, and travelling expense. For barter deals, brands list the exact product provided and creators add their shipping address in the agreement.",
                },
                {
                  q: "When do creators receive their payout?",
                  a: "Once all deliverables are shared and the brand confirms completion, the net payout is processed to the creator within 24 hours.",
                },
              ].map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <motion.div
                    key={item.q}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.35, delay: idx * 0.05 }}
                    className="py-4 sm:py-5"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                      className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group"
                    >
                      <div className="flex items-baseline gap-3.5 min-w-0">
                        <span className="text-xs font-bold text-muted-foreground/60 tabular-nums shrink-0">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="font-display text-sm sm:text-base font-bold text-foreground group-hover:text-primary transition-colors">
                          {item.q}
                        </span>
                      </div>
                      <span
                        className={cn(
                          "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border transition-transform duration-300",
                          isOpen
                            ? "rotate-45 border-primary text-primary bg-primary/5"
                            : "text-muted-foreground group-hover:border-primary/50"
                        )}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="pt-2.5 pl-8 pr-8 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                            {item.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* =========================
          CTA — FULL-WIDTH SOLID CRIMSON BAND
      ========================= */}
      <section className="w-full bg-[#9B0E1D] text-[#FDFDFD] py-16 sm:py-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8"
        >
          <h2 className="font-display text-3xl font-bold sm:text-5xl">
            {profile?.role === "creator"
              ? "Ready for your next brand collaboration?"
              : "Ready to launch your next campaign?"}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-white/85">
            {profile?.role === "creator"
              ? "Browse open brand briefs, negotiate directly, and get paid safely under Pravixo Escrow."
              : "Join thousands of brands and creators using Pravixo to grow together."}
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {!user ? (
              <Link to="/register">
                <Button
                  size="lg"
                  className="rounded-full border border-white bg-white text-[#111111] font-semibold hover:bg-[#F6ECE3] hover:text-[#111111] transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                >
                  Start free
                </Button>
              </Link>
            ) : (
              <Link
                to={
                  profile?.role === "creator"
                    ? "/dashboard/influencer"
                    : "/dashboard/customer"
                }
              >
                <Button
                  size="lg"
                  className="rounded-full border border-white bg-white text-[#111111] font-semibold hover:bg-[#F6ECE3] hover:text-[#111111] transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                >
                  Go to Dashboard
                </Button>
              </Link>
            )}

            <Link
              to={
                profile?.role === "creator"
                  ? "/dashboard/creator?tab=campaigns"
                  : "/browse"
              }
            >
              <Button
                size="lg"
                variant="outline"
                className="rounded-full border-white/70 bg-transparent text-white font-semibold hover:bg-white hover:text-[#111111] transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                {profile?.role === "creator" ? "Explore Campaigns" : "Explore creators"}
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>



      {/* Campaign Details Preview Dialog */}
      <Dialog
        open={Boolean(selectedCampaignDetail)}
        onOpenChange={(open) => {
          if (!open) setSelectedCampaignDetail(null);
        }}
      >
        <DialogContent className="max-w-2xl rounded-3xl p-6 sm:p-8 bg-card border-border text-foreground max-h-[90vh] overflow-y-auto">
          {selectedCampaignDetail && (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-border/80">
                <div className="flex items-center gap-3">
                  <img
                    src={
                      resolveImageUrl(
                        selectedCampaignDetail.brand?.avatarUrl || selectedCampaignDetail.brand?.avatar
                      ) || getGenderAvatar(selectedCampaignDetail.brand?.fullName || "Brand", "male", "brand")
                    }
                    alt={selectedCampaignDetail.brand?.fullName || "Brand"}
                    className="h-14 w-14 rounded-2xl border-2 border-border/80 object-cover bg-muted shrink-0"
                  />
                  <div>
                    <h3 className="text-xl font-bold font-display text-foreground flex items-center gap-1.5">
                      {selectedCampaignDetail.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground flex items-center gap-1.5 mt-0.5">
                      <span className="font-semibold text-foreground">
                        {selectedCampaignDetail.brand?.fullName || selectedCampaignDetail.brand?.name || "Brand Partner"}
                      </span>
                      •
                      <MapPin className="h-3.5 w-3.5 text-[#BC1224] dark:text-[#E89609]" />
                      <span>{selectedCampaignDetail.location || selectedCampaignDetail.brand?.location || "Pan India"}</span>
                    </p>
                  </div>
                </div>

                <Badge className="rounded-full bg-[#BC1224]/10 dark:bg-[#E89609]/15 text-[#BC1224] dark:text-[#E89609] border border-[#BC1224]/30 dark:border-[#E89609]/30 text-xs font-bold shrink-0 px-3 py-1">
                  {selectedCampaignDetail.category || "General"}
                </Badge>
              </div>

              {/* Brief Description */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Campaign Brief & Overview
                </h4>
                <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-line bg-secondary/30 p-4 rounded-2xl border border-border/60">
                  {selectedCampaignDetail.description}
                </p>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="bg-secondary/40 p-3.5 rounded-2xl border border-border/60">
                  <span className="text-[11px] font-medium text-muted-foreground block">
                    Creator Payout
                  </span>
                  <span className="text-base font-black text-[#E89609] mt-0.5 block">
                    {Number(selectedCampaignDetail.creatorMinBudget || selectedCampaignDetail.budgetPerCreator || 0) > 0
                      ? `₹${Number(selectedCampaignDetail.creatorMinBudget || selectedCampaignDetail.budgetPerCreator).toLocaleString()}`
                      : selectedCampaignDetail.isBarterAllowed
                      ? "Product Perks (Barter)"
                      : `₹${Number(selectedCampaignDetail.totalBudget || 0).toLocaleString()}`}
                  </span>
                </div>

                <div className="bg-secondary/40 p-3.5 rounded-2xl border border-border/60">
                  <span className="text-[11px] font-medium text-muted-foreground block">
                    Required Followers
                  </span>
                  <span className="text-base font-bold text-foreground mt-0.5 block flex items-center gap-1">
                    <Users className="h-4 w-4 text-[#BC1224] dark:text-[#E89609]" />
                    {selectedCampaignDetail.minFollowers
                      ? `${Number(selectedCampaignDetail.minFollowers).toLocaleString()}+ fans`
                      : "Open to all"}
                  </span>
                </div>

                <div className="col-span-2 sm:col-span-1 bg-secondary/40 p-3.5 rounded-2xl border border-border/60">
                  <span className="text-[11px] font-medium text-muted-foreground block">
                    Compensation Type
                  </span>
                  <span className="text-sm font-bold text-foreground mt-1 block flex items-center gap-1">
                    <Handshake className="h-4 w-4 text-emerald-500" />
                    {selectedCampaignDetail.isBarterAllowed ? "Paid / Barter" : "Direct Escrow Payout"}
                  </span>
                </div>
              </div>

              {/* Deliverables */}
              {selectedCampaignDetail.deliverables && selectedCampaignDetail.deliverables.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Required Deliverables
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedCampaignDetail.deliverables.map((deliv, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#BC1224]/10 dark:bg-[#E89609]/15 text-[#BC1224] dark:text-[#E89609] dark:text-[#E89609] font-semibold text-xs px-3 py-1.5 border border-[#BC1224]/30 dark:border-[#E89609]/30"
                      >
                        <Sparkles className="h-3 w-3" />
                        {typeof deliv === "object" ? `${deliv.quantity || 1}x ${deliv.type || "Deliverable"}` : deliv}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Footer */}
              <div className="pt-4 border-t border-border flex flex-col sm:flex-row items-center justify-end gap-3">
                <Button
                  variant="outline"
                  className="w-full sm:w-auto rounded-full cursor-pointer"
                  onClick={() => setSelectedCampaignDetail(null)}
                >
                  Close
                </Button>
                {selectedCampaignDetail.isParticipating || selectedCampaignDetail.requestStatus === "accepted" ? (
                  <Button
                    className="w-full sm:w-auto rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-8 cursor-pointer"
                    onClick={() => {
                      setSelectedCampaignDetail(null);
                      navigate("/dashboard/creator?tab=campaigns");
                    }}
                  >
                    <CheckCircle2 className="w-4 h-4 mr-1.5" />
                    Active Collaboration
                  </Button>
                ) : selectedCampaignDetail.isRequested || selectedCampaignDetail.requestStatus === "pending" ? (
                  <Button
                    className="w-full sm:w-auto rounded-full bg-amber-500 hover:bg-amber-600 text-white font-bold px-8 cursor-pointer"
                    onClick={() => {
                      setSelectedCampaignDetail(null);
                      navigate("/dashboard/creator?tab=campaigns");
                    }}
                  >
                    <Clock className="w-4 h-4 mr-1.5" />
                    Applied (Pending Review)
                  </Button>
                ) : (
                  <Button
                    className="w-full sm:w-auto rounded-full gradient-sunset text-white font-bold px-8 cursor-pointer"
                    onClick={() => {
                      setSelectedCampaignDetail(null);
                      if (!user) {
                        setShowCreatorSignupModal(true);
                      } else if (profile?.role === "creator") {
                        navigate("/dashboard/creator?tab=campaigns");
                      } else {
                        navigate("/dashboard/brand?tab=campaigns");
                      }
                    }}
                  >
                    {profile?.role === "creator" ? "Apply to Campaign" : "Explore Campaign"}
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Creator Account Registration Dialog for Unauthenticated Visitors */}
      <Dialog open={showCreatorSignupModal} onOpenChange={setShowCreatorSignupModal}>
        <DialogContent className="sm:max-w-md rounded-3xl p-6 bg-card border-border text-foreground ">
          <DialogHeader className="text-center sm:text-center space-y-2">
            <div className="mx-auto w-14 h-14 rounded-3xl gradient-sunset flex items-center justify-center text-white mb-1">
              <Sparkles className="w-7 h-7" />
            </div>
            <DialogTitle className="font-display text-2xl font-bold text-foreground">
              Creator Account Required
            </DialogTitle>
            <DialogDescription className="text-muted-foreground text-sm leading-relaxed">
              To apply for this campaign and collaborate with verified brands, you need to create a <strong>Creator Account</strong> on <strong>Pravixo</strong>.
            </DialogDescription>
          </DialogHeader>

          <div className="bg-secondary/40 rounded-2xl p-4 border border-border/80 my-2 space-y-2 text-xs text-foreground/90">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Free instant profile & audited dynamic media kit</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Guaranteed 100% upfront escrow payment security</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Direct brand chat & campaign contract management</span>
            </div>
          </div>

          <DialogFooter className="flex flex-col sm:flex-col gap-2 pt-2">
            <Button
              className="w-full rounded-full gradient-sunset text-white font-bold h-11 text-sm cursor-pointer"
              onClick={() => {
                setShowCreatorSignupModal(false);
                navigate("/register?role=creator");
              }}
            >
              Create Free Creator Account
            </Button>
            <Button
              variant="outline"
              className="w-full rounded-full bg-secondary hover:bg-secondary/80 text-foreground border-border font-semibold h-10 text-xs cursor-pointer"
              onClick={() => {
                setShowCreatorSignupModal(false);
                navigate("/login", {
                  state: { from: "/dashboard/creator?tab=campaigns" },
                });
              }}
            >
              Already have an account? Sign In
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            onClick={() => setShowAuthModal(false)}
          />

          <div className="relative w-full max-w-sm rounded-3xl border border-border bg-card p-6 animate-in fade-in zoom-in duration-200">
            <h3 className="font-display text-lg font-bold text-foreground">
              Sign In Required
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Please sign in or create an account to view full profile details and pricing tiers.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowAuthModal(false)}
                className="rounded-full"
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  setShowAuthModal(false);
                  navigate("/login", {
                    state: { from: pendingRedirectUrl },
                  });
                }}
                className="rounded-full gradient-sunset border-0 text-white "
              >
                Sign In
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}