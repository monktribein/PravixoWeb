import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { getCreatorMedalInfo } from "@/utils/creatorMedal";

const FLOW_STEPS = [
  "Discover",
  "Connect",
  "Negotiate",
  "Create",
  "Review",
  "Approve and complete",
];

const BRAND_STEPS = [
  {
    title: "Create your brand profile",
    summary: "Add your brand details so creators know who they’re working with.",
    more: "Include your logo, description, industry, website, contact person, location and social profiles. You can also add catalogues, product images and brand guidelines.",
  },
  {
    title: "Find your creators",
    summary: "Invite applications or approach a creator yourself.",
    more: "A public campaign is open for eligible creators to apply to. A private offer goes to one creator whose profile you’ve chosen.",
  },
  {
    title: "Send a clear brief",
    summary: "Say what you need, by when, and what you’ll give in return.",
    more: "Cover platforms, number of reels, posts or stories, products, remote or on-location work, deadline, budget or barter, and how you may reuse the content.",
  },
  {
    title: "Agree and arrange",
    summary: "Both sides accept the terms before any work starts.",
    more: "A sent offer isn’t a hire until the creator accepts. For paid work, follow the payment instructions before production. For barter, arrange the product or service.",
  },
  {
    title: "Review and approve",
    summary: "Check the content and ask for changes if needed.",
    more: "You get up to two revisions within the agreed brief. New deliverables or a changed scope need a new agreement. After approval you receive the final files and settle what was agreed.",
  },
];

const CREATOR_STEPS = [
  {
    title: "Join for free",
    summary: "Build a profile that shows what you do.",
    more: "Add your bio, location, niche, social handles, audience numbers and portfolio. Set packages and prices for stories, posts, reels, YouTube or UGC. Keep everything accurate.",
  },
  {
    title: "Get opportunities",
    summary: "Apply to campaigns or receive private offers.",
    more: "Browse public campaigns and apply to the ones that fit. Brands who find your profile can also send an offer straight to you.",
  },
  {
    title: "Discuss and decide",
    summary: "Read the full offer, negotiate, then accept or decline.",
    more: "Check deliverables, deadline, pay or barter benefit, expenses and usage rights. Don’t start work until the terms are confirmed by both sides.",
  },
  {
    title: "Create and submit",
    summary: "Make the content and send it for review.",
    more: "Follow the brief and deadline, and tell the brand early if something will be late. Up to two revisions within the agreed scope are part of the standard flow.",
  },
  {
    title: "Get paid or receive your benefit",
    summary: "Once approved, deliver the final files and complete the deal.",
    more: "Paid work is settled under the agreed payment terms, with your Pravixo fee applied. Barter work gives you the agreed product, service or benefit.",
  },
];

const CAMPAIGN_PACKAGES = [
  { id: "starter", duration: "1 month", price: "₹5,000", creators: "5 creators" },
  { id: "growth", duration: "2 months", price: "₹10,000", creators: "12 creators" },
  { id: "scale", duration: "6 months", price: "₹20,000", creators: "30 creators" },
];

const BRAND_MORE = [
  {
    title: "What goes in a private offer",
    items: [
      "Your brief, typed or as a voice recording. AI Pitch can draft it for you to edit before sending.",
      "Platforms: Instagram, Facebook or YouTube.",
      "Number of reels, posts, stories or other content.",
      "Products you’ll share, with details and quantity.",
      "Remote (creator’s choice) or on-location shoot, with visit instructions.",
      "Deadline in days after product delivery, paid budget or barter terms, and the private campaign terms.",
    ],
  },
  {
    title: "How a public campaign works",
    items: [
      "Add a title, objective, category, niche and platforms.",
      "Set creator requirements, deliverables, budget or barter, dates and location.",
      "Publish, review applications and select your creators.",
    ],
  },
  {
    title: "Your dashboard",
    items: [
      "Brand profile, assets and verification status.",
      "Creator search and shortlist.",
      "Campaigns, private offers and applications.",
      "Active work, deadlines, reviews and notifications.",
    ],
  },
  {
    title: "Your responsibilities",
    items: [
      "Give accurate brand and campaign information and a realistic brief.",
      "Share products and materials on time.",
      "Give clear feedback promptly and honour the agreed payment or benefit.",
    ],
  },
];

const BRAND_FAQS = [
  {
    q: "What does it cost my brand?",
    a: "Barter campaigns carry a ₹499 platform fee. On paid campaigns, the platform commission is charged to the creator.",
  },
  {
    q: "Is there a minimum budget?",
    a: "No minimum campaign budget has been set.",
  },
  {
    q: "Can I reuse the creator’s content?",
    a: "Only as you both agree. State where, how long, and whether it can be used in ads before the creator accepts.",
  },
  {
    q: "How many revisions are included?",
    a: "Up to two in the standard workflow, within the original brief.",
  },
];

const CREATOR_BADGES = [
  { tier: "bronze", name: "Bronze", fee: "20%", sub: "1st collab 10% · 2nd 15% · 3rd–15th 20%" },
  { tier: "silver", name: "Silver", fee: "18%", sub: "16 – 40 completed collaborations" },
  { tier: "gold", name: "Gold", fee: "16%", sub: "41 – 80 completed collaborations" },
  { tier: "platinum", name: "Platinum", fee: "12%", sub: "81+ completed collaborations" },
];

const CREATOR_MORE = [
  {
    title: "Your dashboard",
    items: [
      "Profile, social accounts and audience numbers.",
      "Portfolio with images, videos and reels.",
      "Packages, prices, add-ons and collaboration preferences.",
      "Campaigns, private offers, active work, submissions and reviews.",
    ],
  },
  {
    title: "Your responsibilities",
    items: [
      "Keep your profile and audience details accurate.",
      "Make original content and deliver on time.",
      "Follow confidentiality, sponsorship disclosure and usage terms.",
    ],
  },
];

const CREATOR_FAQS = [
  {
    q: "What does Pravixo charge me?",
    a: "Joining is free. On paid collaborations the fee is 10% on your first, 15% on your second, and then 20% to 12% depending on your badge (Bronze 20%, Silver 18%, Gold 16%, Platinum 12%). You pay no platform fee on barter; the brand pays it.",
  },
  {
    q: "Can I decline an offer?",
    a: "Yes. You choose to accept or decline every private offer.",
  },
  {
    q: "Can I negotiate my rate?",
    a: "Yes. Discuss rate and terms with the brand. Nothing is final until you both agree.",
  },
  {
    q: "How many revisions are included?",
    a: "Up to two in the standard workflow, within the original brief.",
  },
];

const SHARED_INFO = [
  {
    title: "Offer status: where is my collaboration?",
    items: [
      "Draft, Sent, Waiting for the creator, Accepted or Declined.",
      "In progress, Submitted, Revision requested, Approved, Completed.",
      "Cancelled or disputed, where policy allows.",
    ],
  },
  {
    title: "Notifications and reviews",
    items: [
      "Get updates on offers, applications, deadlines, feedback, approvals and payments where available.",
      "Brands and creators can review each other after a completed collaboration.",
    ],
  },
  {
    title: "Add-on services",
    items: [
      "Professional videography: ₹15,000",
      "Podcast recording: ₹8,000",
      "Short-form video editing: ₹5,000",
      "Verified profile badge: ₹2,500",
      "Dedicated campaign management: ₹25,000",
      "Product photography: ₹12,000",
      "Please confirm price and availability before booking.",
    ],
    linkTo: "/addons",
    linkLabel: "Explore Add-on Services",
  },
];

export default function HowItWorks() {
  const { hash } = useLocation();
  const [tab, setTab] = useState(hash === "#creators" ? "creators" : "brands");
  const [completedCount, setCompletedCount] = useState(0);

  useEffect(() => {
    document.title = "How Pravixo works for brands and creators";
  }, []);

  useEffect(() => {
    if (hash === "#creators") setTab("creators");
    else if (hash === "#brands") setTab("brands");
  }, [hash]);

  const switchTab = (next) => {
    setTab(next);
    window.history.replaceState(null, "", `#${next}`);
    const el = document.getElementById("guide-tabs");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const medalInfo = getCreatorMedalInfo(completedCount);
  const netOn10k = 10000 - medalInfo.commissionPercent * 100;
  const activeTierLabel =
    completedCount === 0
      ? "Welcome rate (1st collab)"
      : completedCount === 1
      ? "Welcome rate (2nd collab)"
      : medalInfo.medal;

  return (
    <div className="min-h-screen bg-[#f4ece4] dark:bg-[#191514] text-[#121212] dark:text-[#f3ece5]">
      {/* HERO */}
      <section className="border-b border-[#d9cfc6] dark:border-[#473e39]">
        <div className="mx-auto max-w-[1100px] px-6 py-12 sm:py-16 lg:py-20">
          <div className="max-w-3xl">
            <h1 className="font-display font-bold tracking-[-0.02em] leading-[1.06] text-[clamp(2.3rem,6vw,4.5rem)]">
              How brands and{" "}
              <em className="font-serif italic font-normal text-[#a92a2e] dark:text-[#e4696c] text-[1.1em]">
                creators
              </em>{" "}
              work together.
            </h1>
            <div className="h-[5px] w-[68px] bg-[#a92a2e] dark:bg-[#e4696c] my-6" />
            <p className="font-serif italic text-xl sm:text-2xl leading-snug max-w-xl text-[#121212]/90 dark:text-[#f3ece5]/90">
              A creative space for meaningful collaborations, from the first offer to the final content.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => switchTab("brands")}
                className="rounded-full bg-[#a92a2e] hover:bg-[#8d2025] text-white border-2 border-[#a92a2e] px-7 py-2.5 text-sm font-bold transition-colors cursor-pointer"
              >
                I’m a brand
              </button>
              <button
                type="button"
                onClick={() => switchTab("creators")}
                className="rounded-full border-2 border-[#c9bdb2] dark:border-[#473e39] hover:border-[#a92a2e] px-7 py-2.5 text-sm font-bold transition-colors cursor-pointer"
              >
                I’m a creator
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FLOW STRIP */}
      <div className="mx-auto max-w-[1100px] px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 py-5 border-b border-[#d9cfc6] dark:border-[#473e39] text-sm font-bold">
          {FLOW_STEPS.map((step) => (
            <span key={step} className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#121212] dark:bg-[#f3ece5]" />
              {step}
            </span>
          ))}
        </div>
      </div>

      {/* STICKY ROLE TABS */}
      <nav
        id="guide-tabs"
        aria-label="Choose your guide"
        className="sticky top-[88px] sm:top-[104px] z-20 flex justify-center gap-2 bg-[#f4ece4]/95 dark:bg-[#191514]/95 backdrop-blur-sm py-3.5 border-b border-[#d9cfc6]/60 dark:border-[#473e39]/60"
      >
        {[
          { id: "brands", label: "For brands" },
          { id: "creators", label: "For creators" },
        ].map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => switchTab(t.id)}
              className={`rounded-full px-6 py-2.5 text-sm font-bold border transition-colors cursor-pointer ${
                active
                  ? "bg-[#a92a2e] border-[#a92a2e] text-white"
                  : "border-[#d9cfc6] dark:border-[#473e39] hover:border-[#a92a2e]"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </nav>

      {/* MAIN CONTENT */}
      <main className="mx-auto max-w-[1100px] px-6 pb-12">
        {tab === "brands" ? (
          <section id="brands" className="pb-10">
            <h2 className="font-display text-3xl font-bold mt-10 mb-2">
              How Pravixo works for brands
            </h2>
            <p className="text-base opacity-85 mb-7">
              Find creators, agree the terms and manage the content in one place.
            </p>

            {/* 5 Steps Grid */}
            <ol className="grid grid-cols-1 md:grid-cols-2 gap-x-10">
              {BRAND_STEPS.map((s, idx) => (
                <li
                  key={s.title}
                  className="border-t border-[#d9cfc6] dark:border-[#473e39] py-5"
                >
                  <div
                    className={`grid place-items-center w-11 h-11 rounded-t-full font-bold mb-3 ${
                      idx % 2 === 1
                        ? "bg-[#a92a2e] text-white"
                        : "bg-[#e9a93a] text-[#121212]"
                    }`}
                  >
                    {idx + 1}
                  </div>
                  <h3 className="font-display text-xl font-bold">{s.title}</h3>
                  <p className="mt-2 text-base opacity-90">{s.summary}</p>
                  <details className="mt-2 group">
                    <summary className="cursor-pointer font-bold text-sm text-[#a92a2e] dark:text-[#e4696c] inline-flex items-center gap-1 list-none">
                      Understand more
                      <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
                    </summary>
                    <p className="mt-2 text-sm opacity-85 leading-relaxed">
                      {s.more}
                    </p>
                  </details>
                </li>
              ))}
            </ol>

            {/* Fee Card */}
            <div className="mt-8 rounded-xl border border-[#d9cfc6] dark:border-[#473e39] border-t-[6px] border-t-[#a92a2e] dark:border-t-[#e4696c] bg-[#fbf7f3] dark:bg-[#241f1d] px-6 py-5">
              <h2 className="font-display text-2xl font-bold mb-3">What you pay</h2>
              <dl className="divide-y divide-[#d9cfc6] dark:divide-[#473e39]">
                <div className="flex gap-4 py-3">
                  <dt className="w-20 shrink-0 font-bold">Barter</dt>
                  <dd>
                    <strong>₹499</strong> platform fee, plus the product or service you agreed to give
                  </dd>
                </div>
                <div className="flex gap-4 py-3">
                  <dt className="w-20 shrink-0 font-bold">Paid</dt>
                  <dd>
                    The creator’s agreed fee. Pravixo’s commission is charged to the creator
                  </dd>
                </div>
              </dl>
            </div>

            {/* Campaign Packages */}
            <h2 className="font-display text-3xl font-bold mt-10 mb-4">
              Campaign packages
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {CAMPAIGN_PACKAGES.map((pkg) => (
                <Link
                  key={pkg.id}
                  to={`/campaign-packages?pay=${pkg.id}`}
                  className="rounded-t-[100px] rounded-b-[14px] border border-[#d9cfc6] dark:border-[#473e39] bg-[#fbf7f3] dark:bg-[#241f1d] text-center px-4 pt-8 pb-5 hover:border-[#a92a2e] transition-colors"
                >
                  <h3 className="font-display text-lg font-bold capitalize">
                    {pkg.duration}
                  </h3>
                  <b className="block text-3xl font-extrabold text-[#a92a2e] dark:text-[#e4696c] my-1">
                    {pkg.price}
                  </b>
                  <p className="text-sm font-semibold opacity-85">{pkg.creators}</p>
                </Link>
              ))}
            </div>

            {/* More to know */}
            <h2 className="font-display text-3xl font-bold mt-10 mb-2">
              More to know
            </h2>
            <div className="divide-y divide-[#d9cfc6] dark:divide-[#473e39]">
              {BRAND_MORE.map((m) => (
                <details key={m.title} className="py-4 group">
                  <summary className="cursor-pointer font-bold flex items-center justify-between list-none">
                    <span>{m.title}</span>
                    <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <ul className="mt-2.5 pl-5 list-disc space-y-1 text-sm opacity-90">
                    {m.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>

            {/* FAQs */}
            <h2 className="font-display text-3xl font-bold mt-10 mb-2">
              Questions brands ask
            </h2>
            <div className="divide-y divide-[#d9cfc6] dark:divide-[#473e39]">
              {BRAND_FAQS.map((f) => (
                <details key={f.q} className="py-4 group">
                  <summary className="cursor-pointer font-bold flex items-center justify-between list-none">
                    <span>{f.q}</span>
                    <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-2 text-sm opacity-90">{f.a}</p>
                </details>
              ))}
            </div>

            <Link
              to="/register?role=brand"
              className="mt-8 inline-block rounded-full bg-[#a92a2e] hover:bg-[#8d2025] text-white border-2 border-[#a92a2e] px-7 py-2.5 text-sm font-bold transition-colors"
            >
              Join as a brand
            </Link>
          </section>
        ) : (
          <section id="creators" className="pb-10">
            <h2 className="font-display text-3xl font-bold mt-10 mb-2">
              How Pravixo works for creators
            </h2>
            <p className="text-base opacity-85 mb-7">
              Show your work, choose your collaborations and know the terms before you start.
            </p>

            {/* 5 Steps Grid */}
            <ol className="grid grid-cols-1 md:grid-cols-2 gap-x-10">
              {CREATOR_STEPS.map((s, idx) => (
                <li
                  key={s.title}
                  className="border-t border-[#d9cfc6] dark:border-[#473e39] py-5"
                >
                  <div
                    className={`grid place-items-center w-11 h-11 rounded-t-full font-bold mb-3 ${
                      idx % 2 === 1
                        ? "bg-[#a92a2e] text-white"
                        : "bg-[#e9a93a] text-[#121212]"
                    }`}
                  >
                    {idx + 1}
                  </div>
                  <h3 className="font-display text-xl font-bold">{s.title}</h3>
                  <p className="mt-2 text-base opacity-90">{s.summary}</p>
                  <details className="mt-2 group">
                    <summary className="cursor-pointer font-bold text-sm text-[#a92a2e] dark:text-[#e4696c] inline-flex items-center gap-1 list-none">
                      Understand more
                      <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
                    </summary>
                    <p className="mt-2 text-sm opacity-85 leading-relaxed">
                      {s.more}
                    </p>
                  </details>
                </li>
              ))}
            </ol>

            {/* Interactive Fee Calculator */}
            <div className="mt-8 rounded-xl border border-[#d9cfc6] dark:border-[#473e39] border-t-[6px] border-t-[#a92a2e] dark:border-t-[#e4696c] bg-[#fbf7f3] dark:bg-[#241f1d] px-6 py-5 space-y-3">
              <h2 className="font-display text-2xl font-bold">
                Your fee on paid work
              </h2>
              <p className="text-sm sm:text-base opacity-90">
                Joining is free. Your 1st paid collaboration has a 10% fee, your 2nd 15%, then badges bring it down as you grow. Barter has no fee for you.
              </p>
              <div>
                <label htmlFor="collab-slider" className="text-sm font-semibold">
                  Collaborations completed: <strong>{completedCount}</strong>
                </label>
                <input
                  id="collab-slider"
                  type="range"
                  min={0}
                  max={100}
                  value={completedCount}
                  onChange={(e) => setCompletedCount(Number(e.target.value))}
                  className="w-full h-9 accent-[#a92a2e] cursor-pointer"
                />
                <output
                  htmlFor="collab-slider"
                  aria-live="polite"
                  className="block text-base sm:text-lg font-bold text-[#121212] dark:text-[#f3ece5]"
                >
                  {activeTierLabel}: {medalInfo.commissionPercent}% fee. On ₹10,000 you keep ₹{netOn10k.toLocaleString("en-IN")} before other deductions.
                </output>
              </div>
            </div>

            {/* Creator Badges */}
            <h2 className="font-display text-3xl font-bold mt-10 mb-1">
              Creator badges
            </h2>
            <p className="text-sm sm:text-base opacity-85 mb-5">
              Each badge lowers your fee and comes with recognition and freebies.
            </p>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {CREATOR_BADGES.map((b) => {
                const isActive = medalInfo.tier === b.tier;
                return (
                  <div
                    key={b.tier}
                    className={`rounded-t-[100px] rounded-b-[14px] bg-[#fbf7f3] dark:bg-[#241f1d] text-center px-3 pt-7 pb-4 transition-all ${
                      isActive
                        ? "border-[3px] border-[#a92a2e] dark:border-[#e4696c] shadow-md"
                        : "border border-[#d9cfc6] dark:border-[#473e39]"
                    }`}
                  >
                    <h3 className="font-display text-lg font-bold">{b.name}</h3>
                    <b className="block text-3xl font-extrabold text-[#a92a2e] dark:text-[#e4696c] my-1">
                      {b.fee}
                    </b>
                    <p className="text-xs opacity-80 leading-snug">{b.sub}</p>
                  </div>
                );
              })}
            </div>

            {/* More to know */}
            <h2 className="font-display text-3xl font-bold mt-10 mb-2">
              More to know
            </h2>
            <div className="divide-y divide-[#d9cfc6] dark:divide-[#473e39]">
              {CREATOR_MORE.map((m) => (
                <details key={m.title} className="py-4 group">
                  <summary className="cursor-pointer font-bold flex items-center justify-between list-none">
                    <span>{m.title}</span>
                    <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <ul className="mt-2.5 pl-5 list-disc space-y-1 text-sm opacity-90">
                    {m.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>

            {/* FAQs */}
            <h2 className="font-display text-3xl font-bold mt-10 mb-2">
              Questions creators ask
            </h2>
            <div className="divide-y divide-[#d9cfc6] dark:divide-[#473e39]">
              {CREATOR_FAQS.map((f) => (
                <details key={f.q} className="py-4 group">
                  <summary className="cursor-pointer font-bold flex items-center justify-between list-none">
                    <span>{f.q}</span>
                    <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-2 text-sm opacity-90">{f.a}</p>
                </details>
              ))}
            </div>

            <Link
              to="/register?role=creator"
              className="mt-8 inline-block rounded-full bg-[#a92a2e] hover:bg-[#8d2025] text-white border-2 border-[#a92a2e] px-7 py-2.5 text-sm font-bold transition-colors"
            >
              Join as a creator
            </Link>
          </section>
        )}

        {/* SHARED ACCORDIONS */}
        <div className="divide-y divide-[#d9cfc6] dark:divide-[#473e39] border-t border-[#d9cfc6] dark:border-[#473e39] mt-2">
          {SHARED_INFO.map((s) => (
            <details key={s.title} className="py-4 group">
              <summary className="cursor-pointer font-bold flex items-center justify-between list-none">
                <span>{s.title}</span>
                <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <ul className="mt-2.5 pl-5 list-disc space-y-1 text-sm opacity-90">
                {s.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              {s.linkTo && (
                <Link
                  to={s.linkTo}
                  className="inline-block mt-3 text-xs font-bold text-[#a92a2e] dark:text-[#e4696c] underline underline-offset-2"
                >
                  {s.linkLabel} →
                </Link>
              )}
            </details>
          ))}
        </div>
      </main>

      {/* READY CTA STRIP */}
      <div className="border-t border-[#d9cfc6] dark:border-[#473e39] py-10 px-5 text-center flex flex-wrap items-center justify-center gap-4">
        <h2 className="font-serif italic font-normal text-4xl">
          Ready to collaborate?
        </h2>
        <Link
          to="/register?role=brand"
          className="rounded-full border-2 border-[#c9bdb2] dark:border-[#473e39] hover:border-[#a92a2e] px-7 py-2.5 text-sm font-bold transition-colors"
        >
          I’m a Brand
        </Link>
        <Link
          to="/register?role=creator"
          className="rounded-full bg-[#a92a2e] hover:bg-[#8d2025] text-white border-2 border-[#a92a2e] px-7 py-2.5 text-sm font-bold transition-colors"
        >
          I’m a Creator
        </Link>
      </div>
    </div>
  );
}
