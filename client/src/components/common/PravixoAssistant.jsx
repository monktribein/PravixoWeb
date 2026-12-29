import { useEffect, useRef, useState } from "react";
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
  Send,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  X,
} from "lucide-react";

import { useAuth } from "@/components/auth/AuthProvider";
import api from "@/lib/api";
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
        id: "chatAdmin",
        title: "Chat with Admin",
        desc: "Message support & get live replies",
        icon: MessageSquareText,
        action: "chat",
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
        id: "pricing-chat",
        title: "Ask Admin",
        desc: "Chat live with our support team",
        icon: MessageSquareText,
        action: "chat",
      },
    ],
  },
};

const CHAT_STORAGE_KEY = "pravixo_assistant_chat_id";

export function PravixoAssistant() {
  const [open, setOpen] = useState(false);
  const [history, setHistory] = useState(["home"]);
  const [mode, setMode] = useState("menu"); // "menu" | "chat"
  const [chatInquiryId, setChatInquiryId] = useState(
    () => localStorage.getItem(CHAT_STORAGE_KEY) || ""
  );
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [sendingChat, setSendingChat] = useState(false);
  const chatScrollRef = useRef(null);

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

  // Poll chat thread while open in chat mode
  useEffect(() => {
    if (!open || mode !== "chat" || !chatInquiryId) return;
    let active = true;

    const fetchThread = async () => {
      try {
        const res = await api.get(`/contact/assistant/${chatInquiryId}`);
        const msgs = res?.data?.data?.messages;
        if (active && Array.isArray(msgs)) {
          setChatMessages(msgs);
        }
      } catch {
        // Ignore transient polling errors
      }
    };

    fetchThread();
    const timer = setInterval(fetchThread, 4000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [open, mode, chatInquiryId]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages, mode]);

  const handleCardClick = (card) => {
    if (card.action === "chat") {
      setMode("chat");
      return;
    }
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

  const handleSendChat = async (e) => {
    e?.preventDefault();
    const cleanText = chatInput.trim();
    if (!cleanText || sendingChat) return;

    const senderName =
      profile?.fullName || user?.fullName || guestName.trim() || "Guest User";
    const senderEmail =
      profile?.email || user?.email || guestEmail.trim() || "guest@pravixo.com";

    setSendingChat(true);
    setChatInput("");
    setChatMessages((prev) => [
      ...prev,
      { sender: "user", text: cleanText, at: new Date().toISOString() },
    ]);

    try {
      const res = await api.post("/contact/assistant/message", {
        inquiryId: chatInquiryId || undefined,
        name: senderName,
        email: senderEmail,
        role: role || "guest",
        message: cleanText,
      });
      const data = res?.data?.data;
      if (data?.inquiryId) {
        setChatInquiryId(data.inquiryId);
        localStorage.setItem(CHAT_STORAGE_KEY, data.inquiryId);
      }
      if (Array.isArray(data?.messages)) {
        setChatMessages(data.messages);
      }
    } catch {
      setChatMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "Could not reach support right now. Please try again or call +91 89292 05573.",
          at: new Date().toISOString(),
        },
      ]);
    } finally {
      setSendingChat(false);
    }
  };

  const handleBack = () => {
    if (mode === "chat") {
      setMode("menu");
      return;
    }
    if (history.length > 1) {
      setHistory((prev) => prev.slice(0, -1));
    }
  };

  const handleReset = () => {
    setMode("menu");
    setHistory(["home"]);
  };

  const handleStartNewChat = () => {
    localStorage.removeItem(CHAT_STORAGE_KEY);
    setChatInquiryId("");
    setChatMessages([]);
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
                  {mode === "chat" ? "Chat with Admin" : "Pravixo Assistant"}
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
            <div className="bg-[#FDF7F5] dark:bg-[#1C1C1C] border-b border-border/50 px-4 py-2 text-[11px] font-semibold text-[#BC1224] dark:text-[#E89609] flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                {history.map((nodeId, idx) => {
                  const node = MENU_NODES[nodeId];
                  if (!node) return null;
                  return (
                    <span key={`${nodeId}-${idx}`} className="flex items-center gap-1.5">
                      {idx > 0 && <span className="opacity-50">›</span>}
                      <button
                        type="button"
                        onClick={() => {
                          setMode("menu");
                          setHistory(history.slice(0, idx + 1));
                        }}
                        className="hover:underline cursor-pointer"
                      >
                        {node.label}
                      </button>
                    </span>
                  );
                })}
                {mode === "chat" && (
                  <span className="flex items-center gap-1.5">
                    <span className="opacity-50">›</span>
                    <span>Live Admin Chat</span>
                  </span>
                )}
              </div>
              {mode === "chat" && chatInquiryId && (
                <button
                  type="button"
                  onClick={handleStartNewChat}
                  className="text-[10px] underline opacity-80 hover:opacity-100 cursor-pointer shrink-0"
                >
                  New Chat
                </button>
              )}
            </div>

            {mode === "menu" ? (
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
            ) : (
              /* LIVE CHAT WITH ADMIN MODE */
              <div className="bg-[#FBF6F3] dark:bg-[#121212] flex flex-col h-[390px]">
                <div
                  ref={chatScrollRef}
                  className="flex-1 overflow-y-auto p-3.5 space-y-2.5"
                >
                  <div className="rounded-2xl bg-card border border-border/60 p-3 text-xs text-muted-foreground">
                    Hi{firstName ? ` ${firstName}` : ""}! Send a message below — it goes directly to the{" "}
                    <strong className="text-foreground">Pravixo Admin team</strong>, and their replies will appear right here.
                  </div>

                  {!user && !chatInquiryId && (
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Your name (optional)"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        className="h-8 rounded-xl border border-border bg-card px-2.5 text-[11px] text-foreground focus:outline-none focus:ring-1 focus:ring-[#BC1224]"
                      />
                      <input
                        type="email"
                        placeholder="Email (optional)"
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        className="h-8 rounded-xl border border-border bg-card px-2.5 text-[11px] text-foreground focus:outline-none focus:ring-1 focus:ring-[#BC1224]"
                      />
                    </div>
                  )}

                  {chatMessages.map((m, idx) => {
                    const isUser = m.sender === "user";
                    return (
                      <div
                        key={idx}
                        className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                      >
                        <span className="text-[9px] font-semibold text-muted-foreground mb-0.5 px-1">
                          {isUser ? "You" : m.sender === "admin" ? "Admin" : "Pravixo Support"}
                        </span>
                        <div
                          className={`rounded-2xl px-3 py-2 text-xs max-w-[85%] whitespace-pre-wrap leading-relaxed ${
                            isUser
                              ? "bg-[#BC1224] dark:bg-[#E89609] text-white dark:text-[#111111]"
                              : "bg-card border border-border/70 text-foreground"
                          }`}
                        >
                          {m.text}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <form
                  onSubmit={handleSendChat}
                  className="p-2.5 border-t border-border/60 bg-card flex items-center gap-2"
                >
                  <input
                    type="text"
                    placeholder="Write a message to Admin..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    className="flex-1 h-9 rounded-full border border-border bg-background px-3.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-[#BC1224]"
                  />
                  <button
                    type="submit"
                    disabled={sendingChat || !chatInput.trim()}
                    aria-label="Send message"
                    className="h-9 w-9 rounded-full bg-[#BC1224] hover:bg-[#9E0F1E] dark:bg-[#E89609] dark:hover:bg-[#D18406] text-white dark:text-[#111111] flex items-center justify-center disabled:opacity-45 cursor-pointer shrink-0"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </form>
              </div>
            )}

            {/* Footer Controls */}
            <div className="border-t border-border/60 bg-card px-4 py-2.5 flex items-center justify-between text-[11px] font-semibold">
              <button
                type="button"
                disabled={mode !== "chat" && history.length <= 1}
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
                onClick={() => setMode(mode === "chat" ? "menu" : "chat")}
                className="inline-flex items-center gap-1 text-[#BC1224] dark:text-[#E89609] hover:underline cursor-pointer"
              >
                {mode === "chat" ? (
                  <>
                    <RotateCcw className="h-3.5 w-3.5" />
                    Menu
                  </>
                ) : (
                  <>
                    <MessageSquareText className="h-3.5 w-3.5" />
                    Chat with Admin
                  </>
                )}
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
