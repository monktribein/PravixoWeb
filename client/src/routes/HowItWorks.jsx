import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  FileSignature,
  Gift,
  Handshake,
  LayoutDashboard,
  Lock,
  MapPin,
  MessageSquare,
  Rocket,
  ShieldCheck,
  Sparkles,
  Upload,
  UserCheck,
  Wallet,
} from "lucide-react";

import { useAuth } from "@/components/auth/AuthProvider";
import { PravixoFlowBanner } from "@/components/common/PravixoFlowBanner";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const CREATOR_STEPS = [
  {
    num: "01",
    title: "Create Profile & Sync Followers",
    short: "Portfolio, Socials & Media Kit",
    icon: UserCheck,
    desc: "Add your niche, location, and at least one social handle. Pravixo auto-fetches your real public followers and builds a shareable Media Kit (/c/your-handle).",
    highlight: "Real followers & live Media Kit",
  },
  {
    num: "02",
    title: "Get Invites or Apply to Campaigns",
    short: "Connections & Open Briefs",
    icon: Sparkles,
    desc: "Brands send Private Campaign requests directly to your Connections, or you can apply to approved Open Campaigns matching your category.",
    highlight: "Direct invites + Open campaigns",
  },
  {
    num: "03",
    title: "Check Net Payout & Negotiate",
    short: "Tiered 10% / 15% / 20% Fee",
    icon: MessageSquare,
    desc: "Before accepting any offer, see the exact Offer Price, Pravixo Fee (10% on 1st collab, 15% on 2nd, 20% from 3rd+), and your Net Payout. Accept or Revise deliverables and price right inside Chat.",
    highlight: "Zero hidden cuts",
  },
  {
    num: "04",
    title: "Accept Terms & Escrow Lock",
    short: "Agreement + Shipping Address",
    icon: FileSignature,
    desc: "Open the Agreement, accept Terms & Conditions (and add your shipping address for Barter/Remote deals). The brand then funds Pravixo Escrow.",
    highlight: "100% payment secured upfront",
  },
  {
    num: "05",
    title: "Deliver Work & Earn in 24h",
    short: "Protected Preview → Payout",
    icon: Wallet,
    desc: "Upload your Reels, Posts, or Shorts. Previews stay non-downloadable until all deliverables are shared and approved—then your net payout arrives within 24 hours.",
    highlight: "Fast 24-hour payout release",
  },
];

const BRAND_STEPS = [
  {
    num: "01",
    title: "Setup Brand Profile & Address",
    short: "Company Info, GPS & Socials",
    icon: Rocket,
    desc: "Complete your brand details, full proper address (via GPS or search), and add at least one official social media account.",
    highlight: "Verified brand presence",
  },
  {
    num: "02",
    title: "Hire Directly or Launch Campaign",
    short: "Private Brief or Open Listing",
    icon: MapPin,
    desc: "Send a Private Campaign with voice/text brief, platform deliverables (IG/FB/YT/Google), Onsite/Remote mode, travel allowance, and budget—or post an Open Campaign.",
    highlight: "Structured, clear briefs",
  },
  {
    num: "03",
    title: "Finalize Offer & Agreement",
    short: "Chat Negotiation & Terms",
    icon: Handshake,
    desc: "Once the creator accepts your connection, review or revise the offer in chat. The creator signs the Agreement Terms & Conditions first.",
    highlight: "Both sides aligned",
  },
  {
    num: "04",
    title: "Pay Safely into Pravixo Escrow",
    short: "Paid Deal or ₹499 Barter Fee",
    icon: Lock,
    desc: "Pay the agreed offer + travel expense (or flat ₹499 Pravixo fee for Barter deals). Funds remain safely locked in Pravixo Escrow.",
    highlight: "Money protected until delivery",
  },
  {
    num: "05",
    title: "Approve & Download Final Assets",
    short: "Protected Review → Full Unlock",
    icon: ShieldCheck,
    desc: "Review uploaded deliverables as the creator submits them. Once all deliverables are shared, confirm final approval to unlock full downloads and release creator payout.",
    highlight: "Full HD downloads unlocked",
  },
];

export default function HowItWorks() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, profile } = useAuth();

  const initialRole =
    searchParams.get("role") === "brand" || (!searchParams.get("role") && profile?.role === "brand")
      ? "brand"
      : "creator";

  const [activeRole, setActiveRole] = useState(initialRole);
  const [selectedStep, setSelectedStep] = useState(0);

  useEffect(() => {
    document.title = "How Pravixo Works — Creator & Brand Flow";
  }, []);

  useEffect(() => {
    const r = searchParams.get("role");
    if (r === "brand" || r === "creator") {
      setActiveRole(r);
      setSelectedStep(0);
    }
  }, [searchParams]);

  const handleRoleChange = (role) => {
    setActiveRole(role);
    setSelectedStep(0);
    setSearchParams({ role });
  };

  const steps = activeRole === "creator" ? CREATOR_STEPS : BRAND_STEPS;
  const activeStepData = steps[selectedStep] || steps[0];

  const dashboardPath =
    profile?.role === "brand" || activeRole === "brand"
      ? "/dashboard/brand"
      : "/dashboard/creator";

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      {/* HEADER */}
      <section className="pt-12 pb-10 border-b border-border/60">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 text-center">
       
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-foreground"
          >
            How Pravixo{" "}
            <span className="font-editorial-italic text-[1.12em] text-gradient-sunset">
              Works
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="mt-3 max-w-2xl mx-auto text-sm sm:text-base text-muted-foreground"
          >
            Understand the complete step-by-step collaboration flow, escrow protection, and how earnings & payouts work for Creators and Brands.
          </motion.p>

          {/* Role Toggle */}
          <div className="mt-6 inline-flex items-center p-1 rounded-full border border-border bg-muted/50">
            <button
              type="button"
              onClick={() => handleRoleChange("creator")}
              className={cn(
                "px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer",
                activeRole === "creator"
                  ? "gradient-sunset text-white"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Creator Flow & Earnings
            </button>
            <button
              type="button"
              onClick={() => handleRoleChange("brand")}
              className={cn(
                "px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer",
                activeRole === "brand"
                  ? "gradient-sunset text-white"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Brand Flow & Hiring
            </button>
          </div>
        </div>
      </section>

      {/* INTERACTIVE VISUAL FLOW DIAGRAM */}
      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                Step-by-Step Diagram
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-foreground mt-1">
                {activeRole === "creator" ? "Creator" : "Brand"}{" "}
                <span className="font-editorial-italic text-[1.12em] text-gradient-sunset">
                  Journey
                </span>
              </h2>
            </div>
            <p className="text-xs text-muted-foreground">
              Click any step node below to inspect how it works
            </p>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeRole}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* 5-NODE CONNECTED FLOW DIAGRAM */}
              <div className="relative grid grid-cols-1 md:grid-cols-5 gap-3">
                {steps.map((step, idx) => {
                  const IconComp = step.icon;
                  const isSelected = selectedStep === idx;
                  return (
                    <motion.button
                      key={step.num}
                      type="button"
                      whileHover={{ y: -3 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelectedStep(idx)}
                      className={cn(
                        "relative text-left p-4 rounded-[10px] border transition-all cursor-pointer flex flex-col justify-between gap-3",
                        isSelected
                          ? "border-primary bg-primary/[0.06]"
                          : "border-border/80 bg-card hover:border-primary/40"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            "inline-flex h-9 w-9 items-center justify-center rounded-[8px] transition-colors",
                            isSelected
                              ? "gradient-sunset text-white"
                              : "bg-muted text-foreground"
                          )}
                        >
                          <IconComp className="h-4 w-4" />
                        </span>
                        <span className="text-xs font-bold text-muted-foreground tabular-nums">
                          {step.num}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-display text-sm font-bold text-foreground leading-snug">
                          {step.title}
                        </h3>
                        <p className="text-[11px] text-muted-foreground mt-1">
                          {step.short}
                        </p>
                      </div>

                      {idx < steps.length - 1 && (
                        <span className="hidden md:flex absolute -right-2.5 top-1/2 -translate-y-1/2 z-10 h-5 w-5 items-center justify-center rounded-full border border-border bg-background text-primary">
                          <ArrowRight className="h-3 w-3" />
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </div>

              {/* ACTIVE STEP DETAIL PANEL */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeRole}-${selectedStep}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="rounded-[10px] border border-border bg-card p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
                >
                  <div className="space-y-2 max-w-2xl">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full gradient-sunset text-white text-[11px] font-bold">
                        Step {activeStepData.num}
                      </span>
                      <span className="text-xs font-semibold text-primary">
                        {activeStepData.highlight}
                      </span>
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                      {activeStepData.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {activeStepData.desc}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={selectedStep === 0}
                      onClick={() => setSelectedStep((s) => Math.max(0, s - 1))}
                      className="rounded-full text-xs h-9 px-4 cursor-pointer"
                    >
                      Previous
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() =>
                        setSelectedStep((s) => (s + 1) % steps.length)
                      }
                      className="rounded-full gradient-sunset border-0 text-white text-xs font-bold h-9 px-5 cursor-pointer"
                    >
                      {selectedStep === steps.length - 1 ? "Restart Flow" : "Next Step"}
                      <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                    </Button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* EARNINGS / PRICING / COLLAB TYPES BREAKDOWN */}
      <section className="py-10 border-t border-border/60">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
              Collaboration Types & Payouts
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-foreground mt-1">
              {activeRole === "creator" ? "How Creators " : "How Brands "}
              <span className="font-editorial-italic text-[1.12em] text-gradient-sunset">
                {activeRole === "creator" ? "Earn" : "Pay & Protect"}
              </span>
            </h2>
          </div>

          {activeRole === "creator" ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="rounded-[10px] border border-border bg-card p-6 space-y-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] bg-emerald-500/10 text-emerald-600">
                  <CreditCard className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold">Paid Collaborations</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Example on a <strong>₹10,000</strong> paid deal: <strong>Bronze</strong> starts at <strong>10% (1st)</strong> / <strong>15% (2nd)</strong> / <strong>20% (3rd–15th)</strong>, then drops automatically as you earn medals — <strong>Silver (16–40): 18%</strong>, <strong>Gold (41–80): 16%</strong>, and <strong>Platinum (81+): 12%</strong>.
                </p>
                <div className="pt-2 border-t border-border/60 text-xs font-semibold text-emerald-600">
                  Net payout shown before you accept
                </div>
              </div>

              <div className="rounded-[10px] border border-border bg-card p-6 space-y-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] bg-[#BC1224]/10 dark:bg-[#E89609]/15 text-[#BC1224] dark:text-[#E89609]">
                  <Gift className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold">Barter Collaborations</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Receive free brand products directly at your shipping address (added securely in the Agreement). Brand pays the ₹499 Pravixo fee — you pay ₹0.
                </p>
                <div className="pt-2 border-t border-border/60 text-xs font-semibold text-[#BC1224] dark:text-[#E89609]">
                  Keep 100% of gifted products
                </div>
              </div>

              <div className="rounded-[10px] border border-border bg-card p-6 space-y-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] bg-amber-500/10 text-amber-600">
                  <MapPin className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold">Onsite Shoots</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Brands share the exact shoot address, date/time, and travelling expense upfront so you have zero surprise travel costs.
                </p>
                <div className="pt-2 border-t border-border/60 text-xs font-semibold text-amber-600">
                  Travel expense locked in Escrow
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="rounded-[10px] border border-border bg-card p-6 space-y-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] bg-primary/10 text-primary">
                  <Lock className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold">Escrow Milestone Lock</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Pay the agreed offer + onsite travel expense into Pravixo Escrow. Creators only receive funds after all deliverables are submitted and approved by you.
                </p>
                <div className="pt-2 border-t border-border/60 text-xs font-semibold text-primary">
                  Zero risk of ghosting
                </div>
              </div>

              <div className="rounded-[10px] border border-border bg-card p-6 space-y-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] bg-emerald-500/10 text-emerald-600">
                  <Gift className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold">Barter Deals (₹499 Fee)</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Run product-seeding collaborations by specifying the barter item and paying a flat ₹499 Pravixo platform fee after the creator signs the agreement.
                </p>
                <div className="pt-2 border-t border-border/60 text-xs font-semibold text-emerald-600">
                  Cost-effective creator seeding
                </div>
              </div>

              <div className="rounded-[10px] border border-border bg-card p-6 space-y-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] bg-blue-500/10 text-blue-600">
                  <Upload className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold">Protected Review & Download</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Preview deliverables as they are uploaded. Once 100% of deliverables are shared, confirm final approval to unlock full downloads immediately.
                </p>
                <div className="pt-2 border-t border-border/60 text-xs font-semibold text-blue-600">
                  Fair for both Creator & Brand
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Full Interactive Creator & Brand Flow Diagram */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-6">
        <PravixoFlowBanner />
      </section>

      {/* BOTTOM ACTION BAR */}
      <section className="pt-6">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-[12px] gradient-sunset p-8 sm:p-10 text-white flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold">
                Ready to jump in?
              </h2>
              <p className="text-sm text-white/85 mt-1">
                Head to your dashboard to set up your profile or explore live opportunities.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {user ? (
                <Link to={dashboardPath}>
                  <Button className="rounded-full bg-white text-zinc-900 hover:bg-white/90 font-bold text-xs sm:text-sm h-11 px-6 cursor-pointer border-0">
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Go to Dashboard
                  </Button>
                </Link>
              ) : (
                <Link to={`/register?role=${activeRole}`}>
                  <Button className="rounded-full bg-white text-zinc-900 hover:bg-white/90 font-bold text-xs sm:text-sm h-11 px-6 cursor-pointer border-0">
                    Create {activeRole === "creator" ? "Creator" : "Brand"} Account
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              )}
              <Link to="/browse">
                <Button className="rounded-full bg-white text-zinc-900 hover:bg-white/90 font-bold text-xs sm:text-sm h-11 px-6 cursor-pointer border-0">
                  Browse Marketplace
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
