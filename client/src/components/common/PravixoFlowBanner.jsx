import { motion } from "motion/react";
import {
  Handshake,
  ClipboardCheck,
  RefreshCw,
  ShieldCheck,
  Layers,
} from "lucide-react";

const CREATOR_BULLETS = [
  "Register for free",
  "Create your profile (niche, platforms, portfolio)",
  "Discover opportunities (paid / barter)",
  "Apply or receive offers",
  "Negotiate (rates, deliverables, timeline)",
  "Accept collaboration & submit content",
  "Revisions (up to 2) and get approval",
  "Receive payment (as per agreed terms)",
];

const BRAND_BULLETS = [
  "Register",
  "Create brand profile (industry, brief, goals)",
  "Discover creators",
  "Post a campaign or send an offer",
  "Shortlist & select creator",
  "Negotiate terms",
  "Fund collaboration (escrow / advance)",
  "Review content & approve deliverables",
  "Complete campaign",
];

const FLOW_STEPS = [
  { label: "Discover", tip: "Find verified creators or campaigns" },
  { label: "Connect", tip: "Send or accept a collaboration invite" },
  { label: "Negotiate", tip: "Finalize deliverables, mode & price" },
  { label: "Confirm", tip: "Sign agreement & lock escrow" },
  { label: "Create", tip: "Produce & submit deliverables" },
  { label: "Review", tip: "Brand reviews up to 2 revisions" },
  { label: "Approve", tip: "Approve final content & downloads" },
  { label: "Complete", tip: "Payout released within 24h" },
];

const KEY_DETAILS = [
  { icon: Handshake, label: "Direct\nNegotiation" },
  { icon: ClipboardCheck, label: "Clear\nDeliverables" },
  { icon: RefreshCw, label: "Up to 2\nRevisions" },
  { icon: ShieldCheck, label: "Secure\nPayment" },
  { icon: Layers, label: "Paid &\nBarter Options" },
];

export function PravixoFlowBanner({ className = "", showEdgeShapes = false }) {
  return (
    <div
      className={`relative w-full text-[#111111] dark:text-[#FDFDFD] ${className}`}
    >
      {/* Decorative Bauhaus edge shapes (optional, when used standalone) */}
      {showEdgeShapes && (
        <div className="pointer-events-none hidden md:block">
          <div className="absolute -left-10 top-14 h-28 w-20 rounded-r-full bg-[#BC1224]" />
          <div className="absolute left-0 top-[156px] h-14 w-10 bg-[#E89609]" />
          <div className="absolute -right-10 top-12 h-28 w-20 rounded-l-full bg-[#111111] dark:bg-white/15" />
          <div className="absolute right-0 top-[148px] h-14 w-10 bg-[#E89609]" />
          <div className="absolute -left-8 -bottom-10 h-24 w-32 rounded-tr-full bg-[#111111] dark:bg-white/10" />
          <div className="absolute left-16 bottom-3 h-7 w-7 rounded-full bg-[#BC1224]" />
          <div className="absolute -right-8 -bottom-10 h-24 w-32 rounded-tl-full bg-[#E89609]" />
        </div>
      )}

      <div className="relative z-10 py-6 sm:py-8">
        {/* Top Row: For Creators — Center Connector — For Brands */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* FOR CREATORS */}
          <div className="lg:col-span-4 space-y-2.5">
            <h3 className="font-display text-lg sm:text-xl font-extrabold uppercase tracking-wide text-[#BC1224] dark:text-[#E89609]">
              For Creators
            </h3>
            <p className="text-xs sm:text-sm font-medium text-[#2C2C2C] dark:text-white/80 leading-snug">
              Find brand opportunities, collaborate and get paid for your creativity.
            </p>
            <motion.div
              animate={{ scaleX: [0.25, 1, 0.25] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              className="h-[2.5px] w-full bg-[#BC1224] dark:bg-[#E89609] origin-left"
            />
            <ul className="space-y-1.5 pt-1 text-xs text-[#2C2C2C] dark:text-white/75">
              {CREATOR_BULLETS.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#BC1224] dark:bg-[#E89609] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* CENTER BAUHAUS CONNECTOR ILLUSTRATION */}
          <div className="lg:col-span-4 flex items-center justify-center py-2">
            <svg
              viewBox="0 0 320 120"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full max-w-[280px] h-auto overflow-visible"
              aria-hidden="true"
            >
              {/* Left wavy connector base + moving pulse + origin circle */}
              <path
                d="M6 32C28 32 32 82 64 82H95"
                className="stroke-[#111111]/25 dark:stroke-white/20"
                strokeWidth="1.5"
              />
              <motion.path
                d="M6 32C28 32 32 82 64 82H95"
                className="stroke-[#BC1224] dark:stroke-[#E89609]"
                strokeWidth="2"
                strokeDasharray="6 6"
                animate={{ strokeDashoffset: [0, -24] }}
                transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
              />
              <circle
                cx="6"
                cy="32"
                r="4"
                className="fill-[#111111] dark:fill-[#E89609]"
              />

              {/* Right wavy connector base + moving pulse + origin circle */}
              <path
                d="M314 32C292 32 288 82 256 82H225"
                className="stroke-[#111111]/25 dark:stroke-white/20"
                strokeWidth="1.5"
              />
              <motion.path
                d="M314 32C292 32 288 82 256 82H225"
                className="stroke-[#BC1224] dark:stroke-[#E89609]"
                strokeWidth="2"
                strokeDasharray="6 6"
                animate={{ strokeDashoffset: [0, -24] }}
                transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
              />
              <circle cx="314" cy="32" r="4" fill="#BC1224" />

              {/* Creator figure (Black in light, Mustard in dark) */}
              <circle cx="122" cy="40" r="14" className="fill-[#111111] dark:fill-[#E89609]" />
              <path
                d="M95 96C95 75 107 60 122 60C137 60 149 75 149 96H95Z"
                className="fill-[#111111] dark:fill-[#E89609]"
              />
              {/* Brand figure (Crimson) */}
              <circle cx="198" cy="40" r="14" fill="#BC1224" />
              <path
                d="M171 96C171 75 183 60 198 60C213 60 225 75 225 96H171Z"
                fill="#BC1224"
              />
              {/* Center bridge + animated 4-point star */}
              <line
                x1="142"
                y1="78"
                x2="178"
                y2="78"
                className="stroke-[#111111] dark:stroke-white"
                strokeWidth="1.5"
              />
              <motion.path
                d="M160 66L163 75L172 78L163 81L160 90L157 81L148 78L157 75L160 66Z"
                className="fill-[#111111] dark:fill-[#E89609]"
                animate={{ scale: [1, 1.18, 1] }}
                transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                style={{ transformOrigin: "160px 78px" }}
              />
            </svg>
          </div>

          {/* FOR BRANDS */}
          <div className="lg:col-span-4 space-y-2.5">
            <h3 className="font-display text-lg sm:text-xl font-extrabold uppercase tracking-wide text-[#BC1224] dark:text-[#E89609]">
              For Brands
            </h3>
            <p className="text-xs sm:text-sm font-medium text-[#2C2C2C] dark:text-white/80 leading-snug">
              Find the right creators, run campaigns and bring your ideas to life.
            </p>
            <motion.div
              animate={{ scaleX: [0.25, 1, 0.25] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              className="h-[2.5px] w-full bg-[#BC1224] dark:bg-[#E89609] origin-left"
            />
            <ul className="space-y-1.5 pt-1 text-xs text-[#2C2C2C] dark:text-white/75">
              {BRAND_BULLETS.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#BC1224] dark:bg-[#E89609] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Middle Row: 8-Step Horizontal Timeline */}
        <div className="mt-10 pt-2">
          <div className="relative grid grid-cols-4 sm:grid-cols-8 gap-y-5 gap-x-2">
            <div className="hidden sm:block absolute left-8 right-8 top-4 h-[1.5px] bg-[#111111]/40 dark:bg-white/25" />
            {FLOW_STEPS.map((step, idx) => (
              <div
                key={step.label}
                className="group relative z-10 flex flex-col items-center text-center gap-2 cursor-pointer transition-transform duration-200 hover:-translate-y-1"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#BC1224] bg-[#F6ECE3] dark:bg-[#191919] text-xs font-extrabold text-[#BC1224] tabular-nums transition-all duration-200 group-hover:bg-[#BC1224] group-hover:text-white group-hover:scale-110">
                  {idx + 1}
                </span>
                <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-[#111111] dark:text-white transition-colors duration-200 group-hover:text-[#BC1224] dark:group-hover:text-[#E89609]">
                  {step.label}
                </span>
                <span className="pointer-events-none opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 hidden sm:block absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#111111] dark:bg-[#FDFDFD] text-[#FDFDFD] dark:text-[#111111] px-2.5 py-1 text-[10px] font-semibold z-20">
                  {step.tip}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Row: Types of Collaborations + Key Details */}
        <div className="mt-10 pt-8 border-t border-[#111111]/12 dark:border-white/12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* TYPES OF COLLABORATIONS */}
          <div className="lg:col-span-6 lg:pr-6 lg:border-r lg:border-[#111111]/15 dark:lg:border-white/15">
            <h4 className="font-display text-sm sm:text-base font-extrabold uppercase tracking-wider text-[#111111] dark:text-white mb-4">
              Types of Collaborations
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Paid Collaboration */}
              <motion.div
                whileHover={{ y: -3 }}
                transition={{ type: "spring", stiffness: 320, damping: 20 }}
                className="group rounded-[10px] border border-[#111111]/12 dark:border-white/12 bg-white/60 dark:bg-card p-4 flex items-center gap-3.5 transition-all duration-200 hover:border-[#BC1224]/50 dark:hover:border-[#E89609]/60 hover:bg-white dark:hover:bg-[#1E1E1E] cursor-pointer"
              >
                <div className="relative h-10 w-12 shrink-0 flex items-center transition-transform duration-200 group-hover:scale-105">
                  <span className="h-8 w-8 rounded-full bg-[#111111] dark:bg-white/80 inline-block" />
                  <span className="h-8 w-8 rounded-full bg-[#BC1224] -ml-3 inline-block opacity-90" />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-xs sm:text-sm font-bold text-[#111111] dark:text-white transition-colors group-hover:text-[#BC1224] dark:group-hover:text-[#E89609]">
                    Paid Collaboration
                  </p>
                  <p className="mt-1 text-[11px] text-[#2C2C2C] dark:text-white/75 leading-snug">
                    Brand pays creator for agreed deliverables. Tiered platform fee: 10% (1st collab), 15% (2nd), 20% (3rd+).
                  </p>
                </div>
              </motion.div>

              {/* Barter Collaboration */}
              <motion.div
                whileHover={{ y: -3 }}
                transition={{ type: "spring", stiffness: 320, damping: 20 }}
                className="group rounded-[10px] border border-[#111111]/12 dark:border-white/12 bg-white/60 dark:bg-card p-4 flex items-center gap-3.5 transition-all duration-200 hover:border-[#E89609]/70 hover:bg-white dark:hover:bg-[#1E1E1E] cursor-pointer"
              >
                <svg
                  viewBox="0 0 40 40"
                  className="h-10 w-10 shrink-0 transition-transform duration-200 group-hover:scale-105"
                  aria-hidden="true"
                >
                  <path
                    d="M20 4C11.2 4 4 11.2 4 20C4 28.8 11.2 36 20 36V4Z"
                    className="fill-[#111111] dark:fill-white/85"
                  />
                  <path
                    d="M20 20H36C36 28.8 28.8 36 20 36V20Z"
                    fill="#E89609"
                  />
                </svg>
                <div className="min-w-0">
                  <p className="font-display text-xs sm:text-sm font-bold text-[#111111] dark:text-white transition-colors group-hover:text-[#BC1224] dark:group-hover:text-[#E89609]">
                    Barter Collaboration
                  </p>
                  <p className="mt-1 text-[11px] text-[#2C2C2C] dark:text-white/75 leading-snug">
                    Creator receives products/services. Brand pays a ₹499 Pravixo platform fee.
                  </p>
                </div>
              </motion.div>
            </div>
          </div>

          {/* KEY DETAILS */}
          <div className="lg:col-span-6">
            <h4 className="font-display text-sm sm:text-base font-extrabold uppercase tracking-wider text-[#111111] dark:text-white mb-4">
              Key Details
            </h4>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 sm:gap-2 divide-x divide-[#111111]/10 dark:divide-white/10">
              {KEY_DETAILS.map(({ icon: Icon, label }) => (
                <motion.div
                  key={label}
                  whileHover={{ y: -2 }}
                  className="group flex flex-col items-center justify-center text-center gap-2 px-2 py-3 rounded-lg transition-colors duration-200 hover:bg-[#BC1224] dark:hover:bg-[#E89609] cursor-pointer"
                >
                  <Icon
                    className="h-7 w-7 text-[#BC1224] dark:text-[#E89609] transition-all duration-200 group-hover:scale-110 group-hover:text-white dark:group-hover:text-[#111111]"
                    strokeWidth={1.6}
                  />
                  <span className="text-[11px] font-semibold text-[#111111] dark:text-white/85 whitespace-pre-line leading-tight transition-colors duration-200 group-hover:text-white dark:group-hover:text-[#111111]">
                    {label}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PravixoFlowBanner;
