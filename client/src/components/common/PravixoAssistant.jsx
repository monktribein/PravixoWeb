import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  Compass,
  CreditCard,
  HelpCircle,
  Home as HomeIcon,
  Layers,
  Megaphone,
  MessageSquareText,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  X,
} from "lucide-react";

import { useAuth } from "@/components/auth/AuthProvider";
import pLogoImg from "@/assets/pravixo-p-logo.png";

const MENU_NODES = {
  home: {
    id: "home",
    label: "Home",
    cards: [
      {
        id: "creators",
        title: "For Creators",
        desc: "Browse campaigns, build media kit, set rates",
        icon: Sparkles,
        next: "creators",
      },
      {
        id: "brands",
        title: "For Brands",
        desc: "Launch campaigns, hire creators, track ROI",
        icon: Building2,
        next: "brands",
      },
      {
        id: "browse",
        title: "Browse & Discover",
        desc: "Explore live campaigns and verified talent",
        icon: Compass,
        next: "browse",
      },
      {
        id: "howItWorks",
        title: "How It Works",
        desc: "Step-by-step creator & brand workflow",
        icon: Layers,
        next: "howItWorks",
      },
      {
        id: "pricing",
        title: "Pricing & Plans",
        desc: "Zero-fee options, Pro & Elite packages",
        icon: CreditCard,
        next: "pricing",
      },
      {
        id: "support",
        title: "Help & Support",
        desc: "Escrow safety, FAQs & contact team",
        icon: HelpCircle,
        next: "support",
      },
    ],
  },
  creators: {
    id: "creators",
    label: "For Creators",
    title: "Creator Tools & Earnings",
    message:
      "Complete your profile, set platform-wise rates, apply to brand campaigns, and receive escrow-protected payouts.",
    cards: [
      {
        id: "creator-dash",
        title: "Creator Dashboard",
        desc: "View active deals, invites & earnings",
        icon: UserCheck,
        route: "/dashboard/creator",
        authRole: "creator",
      },
      {
        id: "creator-edit",
        title: "Edit Profile & Rates",
        desc: "Update bio, niche, portfolio & rate card",
        icon: Sparkles,
        route: "/dashboard/creator?edit=1",
        authRole: "creator",
      },
      {
        id: "creator-browse",
        title: "Live Campaigns",
        desc: "Discover open paid & barter collaborations",
        icon: Megaphone,
        route: "/browse?tab=campaigns",
      },
      {
        id: "creator-flow",
        title: "Creator Flow",
        desc: "Learn how applications & payouts work",
        icon: Layers,
        route: "/how-it-works?role=creator",
      },
    ],
  },
  brands: {
    id: "brands",
    label: "For Brands",
    title: "Brand Campaigns & Hiring",
    message:
      "Launch paid or barter campaigns, review creator applications, track deliverables, and release escrow payments safely.",
    cards: [
      {
        id: "brand-dash",
        title: "Brand Dashboard",
        desc: "Manage campaigns, requests & approvals",
        icon: Building2,
        route: "/dashboard/brand",
        authRole: "brand",
      },
      {
        id: "brand-edit",
        title: "Edit Brand Details",
        desc: "Update company info, socials & KYC",
        icon: ShieldCheck,
        route: "/dashboard/brand?edit=1",
        authRole: "brand",
      },
      {
        id: "brand-browse",
        title: "Find Creators",
        desc: "Filter verified creators by niche & city",
        icon: Users,
        route: "/browse",
      },
      {
        id: "brand-flow",
        title: "Brand Flow",
        desc: "See how campaign hiring & escrow work",
        icon: Layers,
        route: "/how-it-works?role=brand",
      },
    ],
  },
  browse: {
    id: "browse",
    label: "Browse & Discover",
    title: "Explore Pravixo",
    message:
      "Jump straight into verified creators, live brand campaigns, or top content categories.",
    cards: [
      {
        id: "browse-creators",
        title: "All Creators",
        desc: "Explore vetted influencers & UGC talent",
        icon: Users,
        route: "/browse",
      },
      {
        id: "browse-campaigns",
        title: "All Campaigns",
        desc: "See active brand briefs & deliverables",
        icon: Megaphone,
        route: "/browse?tab=campaigns",
      },
      {
        id: "browse-cats",
        title: "Categories",
        desc: "Fashion, Tech, Beauty, Food & more",
        icon: Compass,
        route: "/categories",
      },
      {
        id: "browse-reviews",
        title: "Reviews",
        desc: "Read verified creator & brand stories",
        icon: MessageSquareText,
        route: "/reviews",
      },
    ],
  },
  howItWorks: {
    id: "howItWorks",
    label: "How It Works",
    title: "How Pravixo Works",
    message:
      "From discovery and agreement to deliverable approval and escrow payout — everything happens in one place.",
    cards: [
      {
        id: "hiw-main",
        title: "Full Walkthrough",
        desc: "View complete step-by-step workflow",
        icon: Layers,
        route: "/how-it-works",
      },
      {
        id: "hiw-protection",
        title: "Escrow & Safety",
        desc: "How Pravixo protects payments & work",
        icon: ShieldCheck,
        route: "/protection",
      },
      {
        id: "hiw-faq",
        title: "FAQs",
        desc: "Quick answers to common questions",
        icon: HelpCircle,
        route: "/faq",
      },
      {
        id: "hiw-tips",
        title: "Pro Tips",
        desc: "Grow faster & close better collabs",
        icon: Sparkles,
        route: "/tips",
      },
    ],
  },
  pricing: {
    id: "pricing",
    label: "Pricing & Plans",
    title: "Plans, Fees & Add-ons",
    message:
      "Start free with Basic, or unlock unlimited applications and priority listing with Pro & Elite plans.",
    cards: [
      {
        id: "pricing-creator",
        title: "Creator Packages",
        desc: "Basic (Free), Pro & Elite membership",
        icon: CreditCard,
        route: "/dashboard/creator?tab=subscription",
        authRole: "creator",
      },
      {
        id: "pricing-addons",
        title: "Add-on Services",
        desc: "Boost visibility & campaign support",
        icon: Sparkles,
        route: "/addons",
      },
      {
        id: "pricing-signup",
        title: "Create Free Account",
        desc: "Join Pravixo as a Creator or Brand",
        icon: UserCheck,
        route: "/register",
      },
      {
        id: "pricing-contact",
        title: "Custom Brand Plan",
        desc: "Talk to us for high-volume campaigns",
        icon: Building2,
        route: "/contact",
      },
    ],
  },
  support: {
    id: "support",
    label: "Help & Support",
    title: "Need Help?",
    message:
      "Our support team is available Mon–Fri, 9:00 AM – 6:00 PM IST at +91 89208 77101, or reach out online.",
    cards: [
      {
        id: "sup-contact",
        title: "Contact Us",
        desc: "Send a message or call +91 89208 77101",
        icon: MessageSquareText,
        route: "/contact",
      },
      {
        id: "sup-help",
        title: "Help Center",
        desc: "Guides for creators & brands",
        icon: HelpCircle,
        route: "/help",
      },
      {
        id: "sup-safety",
        title: "Escrow Protection",
        desc: "Learn about payout & deal security",
        icon: ShieldCheck,
        route: "/protection",
      },
      {
        id: "sup-faq",
        title: "Read FAQs",
        desc: "Instant answers on payouts & KYC",
        icon: Layers,
        route: "/faq",
      },
    ],
  },
};

export function PravixoAssistant() {
  const [open, setOpen] = useState(false);
  const [history, setHistory] = useState(["home"]);
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  const currentId = history[history.length - 1] || "home";
  const currentNode = MENU_NODES[currentId] || MENU_NODES.home;
  const role = profile?.role || user?.role;
  const firstName =
    profile?.fullName?.split(" ")[0] ||
    user?.fullName?.split(" ")[0] ||
    user?.email?.split("@")[0] ||
    "";

  const handleCardClick = (card) => {
    if (card.next && MENU_NODES[card.next]) {
      setHistory((prev) => [...prev, card.next]);
      return;
    }
    if (card.route) {
      if (card.authRole && !user) {
        navigate(`/login?role=${card.authRole}`);
      } else {
        navigate(card.route);
      }
      setOpen(false);
    }
  };

  const handleBack = () => {
    if (history.length > 1) {
      setHistory((prev) => prev.slice(0, -1));
    }
  };

  const handleReset = () => {
    setHistory(["home"]);
  };

  return (
    <>
      {/* FLOATING ASSISTANT PANEL */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-20 right-4 sm:right-6 z-[80] w-[calc(100vw-2rem)] max-w-[380px] rounded-2xl border border-border/70 bg-card shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Branded Top Header */}
            <div className="bg-[#BC1224] dark:bg-[#E89609] text-white dark:text-[#111111] px-4 py-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-sm overflow-hidden">
                  <img
                    src={pLogoImg}
                    alt="Pravixo"
                    className="h-5 w-5 object-contain"
                  />
                </span>
                <span className="font-outfit text-sm font-bold tracking-tight">
                  Pravixo Assistant
                </span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Pravixo Assistant"
                className="h-7 w-7 rounded-full flex items-center justify-center hover:bg-black/15 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Breadcrumb Strip */}
            <div className="bg-[#FDF7F5] dark:bg-[#1C1C1C] border-b border-border/50 px-4 py-2 text-[11px] font-semibold text-[#BC1224] dark:text-[#E89609] flex items-center gap-1.5 flex-wrap">
              {history.map((nodeId, idx) => {
                const node = MENU_NODES[nodeId];
                if (!node) return null;
                return (
                  <span key={`${nodeId}-${idx}`} className="flex items-center gap-1.5">
                    {idx > 0 && <span className="opacity-50">›</span>}
                    <button
                      type="button"
                      onClick={() => setHistory(history.slice(0, idx + 1))}
                      className="hover:underline cursor-pointer"
                    >
                      {node.label}
                    </button>
                  </span>
                );
              })}
            </div>

            {/* Body */}
            <div className="bg-[#FBF6F3] dark:bg-[#121212] p-3.5 space-y-3 max-h-[410px] overflow-y-auto">
              {/* Greeting / Section Message Card */}
              <div className="rounded-2xl bg-card border border-border/60 p-3.5 shadow-sm">
                {currentId === "home" ? (
                  <>
                    <p className="text-xs sm:text-[13px] font-bold text-foreground">
                      Hello{firstName ? `, ${firstName}` : ""}! Welcome to Pravixo 👋
                    </p>
                    <p className="mt-1 text-[11px] sm:text-xs text-muted-foreground leading-relaxed">
                      {user
                        ? `You are signed in as a ${role === "brand" ? "Brand" : "Creator"}. What would you like to do?`
                        : "You are browsing as a guest. What would you like to do?"}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-xs sm:text-[13px] font-bold text-foreground">
                      {currentNode.title}
                    </p>
                    <p className="mt-1 text-[11px] sm:text-xs text-muted-foreground leading-relaxed">
                      {currentNode.message}
                    </p>
                  </>
                )}
              </div>

              {/* 2-Column Option Cards */}
              <div className="grid grid-cols-2 gap-2.5">
                {currentNode.cards.map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => handleCardClick(card)}
                      className="group rounded-2xl bg-card border border-border/60 p-3 text-left hover:border-[#BC1224]/45 dark:hover:border-[#E89609]/45 hover:shadow-sm transition-all cursor-pointer flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#BC1224]/10 dark:bg-[#E89609]/15 text-[#BC1224] dark:text-[#E89609]">
                          <Icon className="h-4 w-4" />
                        </span>
                        {card.route && (
                          <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground opacity-60 group-hover:opacity-100 group-hover:text-[#BC1224] dark:group-hover:text-[#E89609] transition-all" />
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-foreground leading-snug">
                          {card.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground leading-snug line-clamp-2">
                          {card.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Footer Controls */}
            <div className="border-t border-border/60 bg-card px-4 py-2.5 flex items-center justify-between text-[11px] font-semibold">
              <button
                type="button"
                disabled={history.length <= 1}
                onClick={handleBack}
                className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <HomeIcon className="h-3.5 w-3.5" />
                Main menu
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-foreground hover:text-[#BC1224] dark:hover:text-[#E89609] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Start again
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FLOATING LAUNCHER BUTTON */}
      <motion.button
        type="button"
        onClick={() => setOpen((v) => !v)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        aria-label="Open Pravixo Assistant"
        className="fixed bottom-6 right-[5.25rem] z-50 h-11 sm:h-12 px-3.5 rounded-full bg-[#BC1224] hover:bg-[#9E0F1E] dark:bg-[#E89609] dark:hover:bg-[#D18406] text-white dark:text-[#111111] shadow-lg flex items-center gap-2 cursor-pointer border border-white/15"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white overflow-hidden shrink-0">
          <img src={pLogoImg} alt="" className="h-4 w-4 object-contain" />
        </span>
        <span className="hidden sm:inline text-xs font-bold tracking-tight">
          {open ? "Close" : "Assistant"}
        </span>
      </motion.button>
    </>
  );
}

export default PravixoAssistant;
