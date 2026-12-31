import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Check,
  Sparkles,
  Users,
  Calendar,
  ArrowRight,
  Lock,
  Phone,
  ShieldCheck,
  TrendingUp,
  Mail,
  MessageCircle,
  Headphones,
  CreditCard,
  Copy,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Textarea } from "@/components/ui/TextArea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { useAuth } from "@/components/auth/AuthProvider";
import api from "@/lib/api";
import { toast } from "sonner";

const CAMPAIGN_PACKAGES = [
  {
    id: "starter",
    name: "Starter",
    badge: "1st Package",
    price: 5000,
    priceLabel: "₹5,000",
    duration: "1 Month",
    creators: 5,
    perCreator: "₹1,000 / creator",
    description:
      "Ideal for brands launching their first creator campaign and testing conversions.",
    popular: false,
    features: [
      "Up to 5 verified creators",
      "1 Month campaign validity",
      "Dedicated campaign workspace & tracker",
      "Paid & barter deal allocation",
      "Deliverables & revision tracking",
      "Standard email & WhatsApp support",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    badge: "Most Popular",
    price: 10000,
    priceLabel: "₹10,000",
    duration: "2 Months",
    creators: 12,
    perCreator: "₹833 / creator",
    description:
      "Built for growing brands scaling product awareness with multiple creators.",
    popular: true,
    features: [
      "Up to 12 verified creators",
      "2 Months campaign validity",
      "Full applicant database & creator comparison",
      "Individual paid & barter offers",
      "Budget tracker & campaign reports (CSV/Excel)",
      "Priority support on +91 89292 05573",
    ],
  },
  {
    id: "scale",
    name: "Scale",
    badge: "Best Value",
    price: 20000,
    priceLabel: "₹20,000",
    duration: "6 Months",
    creators: 30,
    perCreator: "₹667 / creator",
    description:
      "Best for established brands running continuous multi-month creator campaigns.",
    popular: false,
    features: [
      "Up to 30 verified creators",
      "6 Months campaign validity",
      "Complete historical campaign records & analytics",
      "Unlimited shortlists & side-by-side comparison",
      "Direct brand-creator chat & milestone tracking",
      "Dedicated account assistance",
    ],
  },
];

const SUPPORT_OPTIONS = [
  {
    id: "email",
    label: "Email Support",
    desc: "Share your campaign brief over email; our team sets it up for you.",
    icon: Mail,
    color: "text-blue-600 bg-blue-500/10 border-blue-500/20",
  },
  {
    id: "live_chat",
    label: "Live Chat",
    desc: "Chat directly with Pravixo Admin to finalize your campaign details.",
    icon: MessageCircle,
    color: "text-emerald-600 bg-emerald-500/10 border-emerald-500/20",
  },
  {
    id: "call_agent",
    label: "Call Agent",
    desc: "Talk to our campaign agent at +91 89292 05573 or request a callback.",
    icon: Headphones,
    color: "text-amber-600 bg-amber-500/10 border-amber-500/20",
  },
  {
    id: "buy_now",
    label: "Buy Now",
    desc: "Pay instantly via Razorpay and activate your campaign package right away.",
    icon: CreditCard,
    color: "text-primary bg-primary/10 border-primary/20",
  },
];

export default function CampaignPackages() {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isBrand =
    Boolean(user) &&
    (profile?.role === "brand" || profile?.role === "customer");

  const [selectedPkg, setSelectedPkg] = useState(null);
  const [supportChannel, setSupportChannel] = useState("buy_now");
  const [briefNotes, setBriefNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedMode, setSubmittedMode] = useState(null); // "call_agent" | "email" | "live_chat" | "paid"

  useEffect(() => {
    document.title = "Campaign Packages — Pravixo";
  }, []);

  // Auto-open Buy Now modal when arriving from Admin's "Pay Now" notification
  useEffect(() => {
    const payId = (searchParams.get("pay") || "").toLowerCase();
    if (!payId || !isBrand) return;
    const matched = CAMPAIGN_PACKAGES.find((p) => p.id === payId);
    if (matched) {
      setSelectedPkg(matched);
      setSupportChannel("buy_now");
      setSubmittedMode(null);
    }
  }, [searchParams, isBrand]);

  const handleOpenPackage = (pkg) => {
    setSelectedPkg(pkg);
    setSupportChannel("buy_now");
    setBriefNotes("");
    setSubmittedMode(null);
  };

  const copyText = (text, label) => {
    navigator.clipboard?.writeText(text);
    toast.success(`${label} copied: ${text}`);
  };

  const launchRazorpayCheckout = (pkg) => {
    const openModal = () => {
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_placeholder",
        amount: pkg.price * 100,
        currency: "INR",
        name: "Pravixo",
        description: `${pkg.name} Campaign Package (${pkg.duration} · ${pkg.creators} Creators)`,
        prefill: {
          name: profile?.fullName || "",
          email: profile?.email || user?.email || "",
          contact: profile?.phone || "",
        },
        theme: { color: "#BC1224" },
        handler: async (response) => {
          try {
            await api.post("/contact", {
              name: profile?.fullName || user?.email || "Brand",
              email: profile?.email || user?.email || "",
              subject: `PAID Campaign Package: ${pkg.name} (${pkg.priceLabel})`,
              message: [
                `Payment ID: ${response.razorpay_payment_id || "N/A"}`,
                `Brand: ${profile?.fullName || "Brand"}`,
                `Package: ${pkg.name} (${pkg.priceLabel} · ${pkg.duration} · ${pkg.creators} Creators)`,
                briefNotes.trim() ? `Brief: ${briefNotes.trim()}` : null,
              ]
                .filter(Boolean)
                .join("\n"),
            });
          } catch {
            // non-blocking
          }
          setSubmittedMode("paid");
          toast.success(`Payment successful for ${pkg.name} Package!`);
        },
        modal: {
          ondismiss: () => toast.info("Payment cancelled."),
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    };

    if (!window.Razorpay) {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = openModal;
      script.onerror = () =>
        toast.error("Could not load Razorpay checkout. Please try again.");
      document.body.appendChild(script);
    } else {
      openModal();
    }
  };

  const handleSubmitSupportRequest = async () => {
    if (!selectedPkg) return;

    // Instant Razorpay Checkout for Buy Now
    if (supportChannel === "buy_now") {
      launchRazorpayCheckout(selectedPkg);
      return;
    }

    setSubmitting(true);
    try {
      const chosenOption =
        SUPPORT_OPTIONS.find((o) => o.id === supportChannel)?.label ||
        supportChannel;
      const brandName = profile?.fullName || user?.email || "Brand";
      const brandEmail = profile?.email || user?.email || "";
      const brandPhone = profile?.phone || "";

      await api.post("/contact", {
        name: brandName,
        email: brandEmail,
        subject: `Campaign Package: ${selectedPkg.name} (${selectedPkg.priceLabel}) — ${chosenOption}`,
        message: [
          `Brand: ${brandName}`,
          `Brand ID: ${profile?._id || user?.id || "N/A"}`,
          brandPhone ? `Phone: ${brandPhone}` : null,
          `Selected Package: ${selectedPkg.name} (${selectedPkg.priceLabel} · ${selectedPkg.duration} · ${selectedPkg.creators} Creators)`,
          `Preferred Support Option: ${chosenOption}`,
          briefNotes.trim() ? `Campaign Brief / Notes: ${briefNotes.trim()}` : null,
        ]
          .filter(Boolean)
          .join("\n"),
      });

      setSubmittedMode(supportChannel);
      toast.success(`Request sent to Admin via ${chosenOption}!`);

      if (supportChannel === "live_chat") {
        setTimeout(() => navigate("/messages"), 900);
      }
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
          "Could not submit request. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!loading && !isBrand) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            Brands Only
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Campaign Packages are exclusively available for logged-in Brand accounts on Pravixo.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link to={user ? "/dashboard/creator" : "/login"}>
              <Button className="rounded-full gradient-sunset border-0 text-white px-6 font-semibold">
                {user ? "Back to Dashboard" : "Sign In as Brand"}
              </Button>
            </Link>
            <Link to="/">
              <Button variant="outline" className="rounded-full px-6">
                Go Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/60 bg-card/40 py-14 sm:py-20">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
        <div className="container relative mx-auto max-w-6xl px-4 text-center">
          <Badge
            variant="secondary"
            className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-bold text-primary"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Exclusive for Brands
          </Badge>
          <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-foreground">
            Campaign Packages
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-base text-muted-foreground">
            Pick a package and pay instantly via Razorpay, or connect with our team via Email, Live Chat, or Call Agent so Admin can launch your campaign for you.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/80 px-3 py-1.5 font-medium">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              Verified Creators
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/80 px-3 py-1.5 font-medium">
              <TrendingUp className="h-3.5 w-3.5 text-primary" />
              Paid &amp; Barter Ready
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/80 px-3 py-1.5 font-medium">
              <Phone className="h-3.5 w-3.5 text-amber-500" />
              Support: +91 89292 05573
            </span>
          </div>
        </div>
      </section>

      {/* 3 Package Cards */}
      <section className="container mx-auto max-w-6xl px-4 -mt-8">
        <div className="grid gap-6 md:grid-cols-3">
          {CAMPAIGN_PACKAGES.map((pkg) => (
            <div
              key={pkg.id}
              className={`relative flex flex-col rounded-3xl border p-6 sm:p-7 transition-all duration-300 ${
                pkg.popular
                  ? "border-primary bg-card shadow-xl shadow-primary/10 ring-1 ring-primary/30 md:-translate-y-2"
                  : "border-border/80 bg-card/90 shadow-sm hover:border-primary/40 hover:shadow-md"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="font-display text-lg font-bold text-foreground">
                  {pkg.name}
                </span>
                <Badge
                  className={`rounded-full px-3 py-0.5 text-[11px] font-bold border-0 ${
                    pkg.popular
                      ? "gradient-sunset text-white shadow-sm"
                      : "bg-secondary text-foreground"
                  }`}
                >
                  {pkg.badge}
                </Badge>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="font-display text-4xl font-black tracking-tight text-foreground">
                  {pkg.priceLabel}
                </span>
                <span className="text-xs font-medium text-muted-foreground">
                  / {pkg.duration}
                </span>
              </div>

              <p className="mt-1 text-xs font-semibold text-primary">
                {pkg.perCreator}
              </p>

              <p className="mt-3 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {pkg.description}
              </p>

              {/* Key Numbers Strip */}
              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl border border-border/70 bg-background/70 px-3 py-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5 text-primary" />
                    Validity
                  </div>
                  <p className="mt-0.5 text-sm font-bold text-foreground">
                    {pkg.duration}
                  </p>
                </div>
                <div className="rounded-2xl border border-border/70 bg-background/70 px-3 py-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                    <Users className="h-3.5 w-3.5 text-primary" />
                    Creators
                  </div>
                  <p className="mt-0.5 text-sm font-bold text-foreground">
                    {pkg.creators} Creators
                  </p>
                </div>
              </div>

              {/* Features */}
              <ul className="mt-6 space-y-2.5 flex-1">
                {pkg.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-foreground/90"
                  >
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              {/* CTAs */}
              <div className="mt-7 space-y-2.5">
                <Button
                  type="button"
                  onClick={() => handleOpenPackage(pkg)}
                  className={`w-full rounded-full h-11 font-bold text-sm cursor-pointer ${
                    pkg.popular
                      ? "gradient-sunset border-0 text-white shadow-glow"
                      : "bg-primary text-primary-foreground hover:bg-primary/90"
                  }`}
                >
                  Activate {pkg.name} Plan
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Button>
                <Link to="/dashboard/brand?tab=campaigns" className="block">
                  <Button
                    variant="outline"
                    className="w-full rounded-full h-9 text-xs font-semibold cursor-pointer"
                  >
                    Go to Brand Campaigns
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Comparison Summary */}
        <div className="mt-12 overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
          <div className="border-b border-border/60 px-6 py-4">
            <h2 className="font-display text-lg font-bold text-foreground">
              Compare Campaign Packages
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Quick overview of price, duration, and creator count across all 3 plans.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/60 bg-muted/30 text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="px-6 py-3">Package</th>
                  <th className="px-6 py-3">Price</th>
                  <th className="px-6 py-3">Duration</th>
                  <th className="px-6 py-3">Creators Included</th>
                  <th className="px-6 py-3">Effective Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {CAMPAIGN_PACKAGES.map((pkg) => (
                  <tr key={pkg.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-6 py-3.5 font-bold text-foreground">
                      {pkg.name}
                      {pkg.popular && (
                        <Badge className="ml-2 rounded-full gradient-sunset border-0 text-[10px] text-white">
                          Popular
                        </Badge>
                      )}
                    </td>
                    <td className="px-6 py-3.5 font-semibold text-foreground">
                      {pkg.priceLabel}
                    </td>
                    <td className="px-6 py-3.5 text-muted-foreground">
                      {pkg.duration}
                    </td>
                    <td className="px-6 py-3.5 font-semibold text-foreground">
                      {pkg.creators} Creators
                    </td>
                    <td className="px-6 py-3.5 font-semibold text-primary">
                      {pkg.perCreator}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Support / Buy Now Modal */}
      <Dialog
        open={Boolean(selectedPkg)}
        onOpenChange={(open) => {
          if (!open) setSelectedPkg(null);
        }}
      >
        <DialogContent className="max-w-lg rounded-3xl border border-border bg-card p-6">
          <DialogHeader>
            <DialogTitle className="font-display text-xl font-bold">
              {submittedMode === "paid"
                ? "Payment Successful!"
                : submittedMode === "call_agent"
                ? "Call Our Campaign Agent"
                : submittedMode === "email"
                ? "Email Our Campaign Team"
                : submittedMode === "live_chat"
                ? "Connecting to Live Chat..."
                : `Choose Option — ${selectedPkg?.name} (${selectedPkg?.priceLabel})`}
            </DialogTitle>
            <DialogDescription>
              {submittedMode === "paid"
                ? "Your payment has been received. Admin will create and launch your campaign on your behalf."
                : submittedMode === "call_agent"
                ? "Copy or dial the number below to speak directly with our team. Once confirmed, Admin will send you a Pay Now notification on your dashboard."
                : submittedMode === "email"
                ? "Copy or open email below to send your campaign brief. Once confirmed, Admin will send you a Pay Now notification on your dashboard."
                : submittedMode === "live_chat"
                ? "Redirecting you to Pravixo Messages..."
                : "Select Buy Now to pay directly via Razorpay, or connect with our team via Email, Live Chat, or Call Agent."}
            </DialogDescription>
          </DialogHeader>

          {submittedMode === "call_agent" ? (
            <div className="space-y-4 pt-2">
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-center space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                  Pravixo Campaign Agent Number
                </p>
                <p className="font-display text-2xl font-black text-foreground tracking-wide">
                  +91 89292 05573
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => copyText("+918929205573", "Phone number")}
                    className="rounded-full px-5 text-xs font-bold gap-1.5 cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy Number
                  </Button>
                  <a href="tel:+918929205573">
                    <Button
                      type="button"
                      className="rounded-full gradient-sunset border-0 text-white px-5 text-xs font-bold gap-1.5 cursor-pointer"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Call Now
                    </Button>
                  </a>
                </div>
              </div>
              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSelectedPkg(null)}
                  className="rounded-full px-6"
                >
                  Done
                </Button>
              </div>
            </div>
          ) : submittedMode === "email" ? (
            <div className="space-y-4 pt-2">
              <div className="rounded-2xl border border-blue-500/30 bg-blue-500/10 p-4 text-center space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                  Pravixo Campaign Support Email
                </p>
                <p className="font-display text-xl font-black text-foreground">
                  support@pravixo.com
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => copyText("support@pravixo.com", "Email")}
                    className="rounded-full px-5 text-xs font-bold gap-1.5 cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy Email
                  </Button>
                  <a
                    href={`mailto:support@pravixo.com?subject=${encodeURIComponent(
                      `Campaign Package Setup — ${selectedPkg?.name} (${profile?.fullName || "Brand"})`
                    )}&body=${encodeURIComponent(
                      `Hi Pravixo Team,\n\nWe selected the ${selectedPkg?.name} Package (${selectedPkg?.priceLabel} · ${selectedPkg?.duration} · ${selectedPkg?.creators} Creators).\n\nBrief:\n${briefNotes || "Please contact us to launch our campaign."}`
                    )}`}
                  >
                    <Button
                      type="button"
                      className="rounded-full gradient-sunset border-0 text-white px-5 text-xs font-bold gap-1.5 cursor-pointer"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Open Email
                    </Button>
                  </a>
                </div>
              </div>
              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSelectedPkg(null)}
                  className="rounded-full px-6"
                >
                  Done
                </Button>
              </div>
            </div>
          ) : submittedMode === "paid" ? (
            <div className="py-4 text-center space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <p className="text-sm text-muted-foreground">
                Active Plan:{" "}
                <strong className="text-foreground">
                  {selectedPkg?.name} ({selectedPkg?.priceLabel} · {selectedPkg?.creators} Creators)
                </strong>
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <Button
                  type="button"
                  onClick={() => {
                    setSelectedPkg(null);
                    navigate("/dashboard/brand?tab=campaigns");
                  }}
                  className="rounded-full gradient-sunset border-0 text-white px-6 font-bold"
                >
                  Open Brand Campaigns
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSelectedPkg(null)}
                  className="rounded-full px-6"
                >
                  Done
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 mt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SUPPORT_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = supportChannel === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSupportChannel(opt.id)}
                      className={`flex flex-col items-start gap-2 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                        active
                          ? "border-primary bg-primary/5 ring-1 ring-primary/40"
                          : "border-border bg-background/60 hover:bg-secondary/50"
                      }`}
                    >
                      <span
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border ${opt.color}`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-xs font-bold text-foreground">
                          {opt.label}
                        </p>
                        <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">
                          {opt.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">
                  Quick Campaign Brief / Requirements (Optional)
                </label>
                <Textarea
                  rows={3}
                  value={briefNotes}
                  onChange={(e) => setBriefNotes(e.target.value)}
                  placeholder="e.g. Need 5 food creators in Delhi for Instagram Reels, paid/barter budget..."
                  className="rounded-xl text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSelectedPkg(null)}
                  className="rounded-full"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={handleSubmitSupportRequest}
                  disabled={submitting}
                  className="rounded-full gradient-sunset border-0 text-white px-6 font-bold cursor-pointer"
                >
                  {submitting
                    ? "Sending..."
                    : supportChannel === "buy_now"
                    ? `Pay ${selectedPkg?.priceLabel} Now`
                    : "Confirm & Continue"}
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
