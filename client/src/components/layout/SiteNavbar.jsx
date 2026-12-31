import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Moon,
  Sun,
  Menu,
  X,
  LogOut,
  MessageSquare,
  UserPlus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Star,
  Sparkles,
  Gift,
  Wallet,
  Megaphone,
  LayoutDashboard,
  CheckCircle2,
  User,
  Briefcase,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "../theme/ThemeProvider";
import { useAuth } from "../auth/AuthProvider";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { toast } from "sonner";
import api from "@/lib/api";
import { PravixoLogo } from "@/components/common/PravixoLogo";
import pLogoImg from "@/assets/pravixo-p-logo.png";
import { NotificationBell } from "./NotificationBell";
import LanguageSwitcher from "./LanguageSwitcher";


import { getGenderAvatar } from "@/utils/avatar";
import { subscribeToPush } from "@/utils/pushNotification";

const baseLinks = [
  { to: "/", label: "Home" },
  { to: "/browse", label: "Browse" },
  { to: "/blog", label: "Blog" },
  { to: "/tips", label: "Pro Tips" },
  { to: "/reviews", label: "Reviews" },
  { to: "/addons", label: "Add-ons" },
];

export function SiteNavbar() {
  const { theme, toggleTheme } = useTheme();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [announcement, setAnnouncement] = useState(null);

  useEffect(() => {
    let active = true;
    const fetchAnnouncement = async () => {
      try {
        const res = await api.get(`/announcement?t=${Date.now()}`);
        if (active && res.data?.success) {
          setAnnouncement(res.data.data || null);
        }
      } catch {
        // non-blocking
      }
    };
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        fetchAnnouncement();
      }
    };
    fetchAnnouncement();
    window.addEventListener("focus", fetchAnnouncement);
    document.addEventListener("visibilitychange", handleVisibility);
    const interval = setInterval(fetchAnnouncement, 10000);
    return () => {
      active = false;
      window.removeEventListener("focus", fetchAnnouncement);
      document.removeEventListener("visibilitychange", handleVisibility);
      clearInterval(interval);
    };
  }, []);

  const hasAnnouncement = Boolean(
    announcement?.enabled === true && announcement?.message?.trim()
  );

  const announcementSlides = (announcement?.message || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const pipeIdx = line.indexOf("|");
      if (pipeIdx !== -1) {
        return {
          text: line.slice(0, pipeIdx).trim(),
          url: line.slice(pipeIdx + 1).trim() || announcement?.linkUrl || "",
        };
      }
      return {
        text: line,
        url: announcement?.linkUrl || "",
      };
    })
    .filter((s) => s.text);

  const [announcementIndex, setAnnouncementIndex] = useState(0);

  useEffect(() => {
    setAnnouncementIndex(0);
  }, [announcement?.message]);

  useEffect(() => {
    if (!hasAnnouncement || announcementSlides.length <= 1) return;
    const timer = setInterval(() => {
      setAnnouncementIndex((prev) => (prev + 1) % announcementSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [hasAnnouncement, announcementSlides.length]);

  const activeSlide =
    announcementSlides[announcementIndex % Math.max(1, announcementSlides.length)] || {
      text: "",
      url: "",
    };
  const { user, profile, signOut, loading } = useAuth();

  const [open, setOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [connectionCount, setConnectionCount] = useState(0);
  const [isNavVisible, setIsNavVisible] = useState(true);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [showPushBanner, setShowPushBanner] = useState(false);
  const [enablingPush, setEnablingPush] = useState(false);
  const userDropdownRef = useRef(null);
  const lastScrollY = useRef(0);

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      if (Notification.permission === "default") {
        setShowPushBanner(true);
      }
    }
  }, []);

  const handleEnablePush = async () => {
    setEnablingPush(true);
    try {
      const res = await subscribeToPush();
      if (res?.success) {
        setShowPushBanner(false);
        toast.success("Push notifications enabled! You'll receive alerts for new campaigns.");
      } else if (res?.reason === "denied") {
        setShowPushBanner(false);
        toast.info("Notifications are blocked in browser settings.");
      } else {
        setShowPushBanner(false);
      }
    } catch (err) {
      console.error("Push subscription error:", err);
    } finally {
      setEnablingPush(false);
    }
  };

  // Click outside to close user dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target)) {
        setIsUserDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY < 80) {
        setIsNavVisible(true);
      } else if (currentScrollY > lastScrollY.current + 8) {
        setIsNavVisible(false);
        setOpen(false);
      } else if (currentScrollY < lastScrollY.current - 8) {
        setIsNavVisible(true);
      }
      lastScrollY.current = currentScrollY;
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const resolveImageUrl = (url) => {
    if (!url) return null;
    if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("blob:")) return url;
    if (url.startsWith("/avatars/") || url.startsWith("/icons/") || url.startsWith("/assets/")) return url;
    let apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";
    if (apiUrl.endsWith("/api")) apiUrl = apiUrl.slice(0, -4);
    if (apiUrl.endsWith("/")) apiUrl = apiUrl.slice(0, -1);
    const cleanPath = url.startsWith("/") ? url : `/${url}`;
    return `${apiUrl}${cleanPath}`;
  };

  useEffect(() => {
    if (!profile?._id) return;

    const fetchCounts = async () => {
      try {
        const [convRes, notifCountRes] = await Promise.all([
          api.get("/conversations", {
            params: { profileId: profile._id, role: profile.role },
          }).catch(() => ({ data: [] })),
          api.get("/connections/notifications/count", {
            params: { profileId: profile._id, role: profile.role },
          }).catch(() => ({ data: { data: 0 } })),
        ]);

        const convs = convRes.data?.data || convRes.data || [];
        const totalUnread = Array.isArray(convs)
          ? convs.reduce((sum, c) => sum + (c.unreadCount || 0), 0)
          : 0;
        setUnreadCount(totalUnread);

        const pendingCount = Number(notifCountRes.data?.data ?? notifCountRes.data ?? 0);
        setConnectionCount(pendingCount);
      } catch (err) {
        // silent fail
      }
    };

    fetchCounts();
    const interval = setInterval(fetchCounts, 6000);
    return () => clearInterval(interval);
  }, [profile]);

  const dashboardBaseUrl =
    profile?.role === "creator"
      ? "/dashboard/creator"
      : "/dashboard/brand";

  const links = [
    ...baseLinks,
    ...(user && (profile?.role === "brand" || profile?.role === "customer")
      ? [{ to: "/campaign-packages", label: "Packages" }]
      : []),
    ...(user && profile?.role === "creator"
      ? [{ to: "/dashboard/creator", label: "Creator" }]
      : []),
    ...(user && (profile?.role === "brand" || profile?.role === "customer")
      ? [{ to: "/dashboard/brand", label: "Brand" }]
      : []),
  ];

  const handleSignOut = () => {
    setShowLogoutModal(true);
  };

  const confirmSignOut = () => {
    signOut();
    setShowLogoutModal(false);
    toast.success("Signed out successfully");
    navigate("/");
    setOpen(false);
  };

  const initial =
    profile?.fullName?.trim()?.[0]?.toUpperCase() ||
    profile?.name?.trim()?.[0]?.toUpperCase() ||
    user?.email?.[0]?.toUpperCase() ||
    "U";

  return (
    <>
      {/* Live Site-Wide Top Announcement Bar (Gallery TICA 5s slider with side arrows) */}
      {hasAnnouncement && (
        <div className="fixed top-0 left-0 right-0 z-[55] h-9 bg-[#9B0E1D] dark:bg-[#1C1C1C] dark:border-b dark:border-[#E89609]/35 text-white flex items-center justify-center overflow-hidden">
          <div className="w-full max-w-3xl mx-auto flex items-center justify-between px-3 sm:px-4">
            <button
              type="button"
              onClick={() =>
                setAnnouncementIndex((prev) =>
                  (prev - 1 + announcementSlides.length) % Math.max(1, announcementSlides.length)
                )
              }
              aria-label="Previous announcement"
              className="shrink-0 inline-flex h-7 w-7 items-center justify-center rounded-full text-white/85 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="flex-1 min-w-0 px-2 flex items-center justify-center overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${announcementIndex}-${activeSlide.text}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                  className="flex items-center justify-center gap-2.5 text-center truncate"
                >
                  {activeSlide.url ? (
                    <Link
                      to={activeSlide.url}
                      className="text-[13px] sm:text-sm font-semibold tracking-wide text-white dark:text-[#FDFDFD] hover:underline truncate cursor-pointer"
                    >
                      {activeSlide.text}
                    </Link>
                  ) : (
                    <span className="text-[13px] sm:text-sm font-semibold tracking-wide text-white dark:text-[#FDFDFD] truncate">
                      {activeSlide.text}
                    </span>
                  )}
                  {activeSlide.url && announcement.linkText && (
                    <Link
                      to={activeSlide.url}
                      className="shrink-0 inline-flex items-center rounded-full bg-white/20 dark:bg-[#E89609]/20 px-2.5 py-0.5 text-xs font-bold text-white dark:text-[#E89609] hover:bg-white/30 transition-colors"
                    >
                      {announcement.linkText} →
                    </Link>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() =>
                setAnnouncementIndex((prev) =>
                  (prev + 1) % Math.max(1, announcementSlides.length)
                )
              }
              aria-label="Next announcement"
              className="shrink-0 inline-flex h-7 w-7 items-center justify-center rounded-full text-white/85 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Permanent floating P badge visible while scrolling when navbar slides away */}
      <AnimatePresence>
        {!isNavVisible && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.9 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={`fixed ${hasAnnouncement ? "top-11" : "top-3"} left-3 sm:left-5 z-[60]`}
          >
            <Link
              to="/"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Pravixo Home"
              className="block hover:scale-105 active:scale-95 transition-transform"
            >
              <img
                src={pLogoImg}
                alt="Pravixo"
                className="h-9 w-auto object-contain"
              />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      <header
        className={`fixed ${hasAnnouncement ? "top-9" : "top-0"} z-50 w-full border-b border-[#111111]/12 dark:border-white/10 bg-[#F6ECE3]/95 dark:bg-[#141414]/95 backdrop-blur-xl transition-transform duration-300 ease-in-out ${
          isNavVisible ? "translate-y-0" : "-translate-y-full"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-3 sm:px-4 lg:px-6 xl:px-8">
          
          {/* Logo */}
          <Link to="/" className="flex items-center shrink-0 mr-1.5 lg:mr-3 xl:mr-4">
            <PravixoLogo className="h-7 lg:h-8 w-auto" />
          </Link>

          {/* Desktop Links — Frosted Pill Navbar with Sliding Active Pill & Gradient Border CTA */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 rounded-full border border-border/70 bg-card/75 backdrop-blur-xl px-1.5 py-1 shrink-0">
            {links.map((l) => {
              const active = pathname === l.to;
              const isRolePill = l.label === "Creator" || l.label === "Brand";

              if (isRolePill) {
                return (
                  <Link
                    key={l.to}
                    to={l.to}
                    className="ml-0.5 inline-flex rounded-full p-[1.5px] bg-[#BC1224] transition-transform duration-200 hover:scale-[1.03] active:scale-95 shrink-0"
                  >
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-card/95 px-3 lg:px-3.5 py-1 text-xs lg:text-[13px] font-semibold text-foreground whitespace-nowrap">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse shrink-0" />
                      <span>{l.label}</span>
                    </span>
                  </Link>
                );
              }

              return (
                <Link
                  key={l.to}
                  to={l.to}
                  className={`relative rounded-full px-2.5 lg:px-3 xl:px-3.5 py-1 text-xs lg:text-[13px] font-medium transition-colors shrink-0 whitespace-nowrap ${
                    active
                      ? "text-foreground font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="navbar-active-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-foreground/[0.08] dark:bg-white/[0.14] -z-10"
                    />
                  )}
                  <span className="relative z-10">{l.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-1 lg:gap-1.5 xl:gap-2 shrink-0">
            <LanguageSwitcher />
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="flex h-8 w-8 lg:h-9 lg:w-9 items-center justify-center rounded-full border border-border bg-card transition-colors hover:bg-secondary cursor-pointer shrink-0"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            {/* Authenticated Icons */}
            {user && (
              <>
                <NotificationBell profileId={profile?._id} />
                <Link
                  to="/connections"
                  className="relative flex h-8 w-8 lg:h-9 lg:w-9 items-center justify-center rounded-full border border-border bg-card transition-colors hover:bg-secondary shrink-0"
                  aria-label="Connections"
                >
                  <UserPlus className="h-4 w-4" />
                  {connectionCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                      {connectionCount}
                    </span>
                  )}
                </Link>

                <Link
                  to="/messages"
                  className="relative flex h-8 w-8 lg:h-9 lg:w-9 items-center justify-center rounded-full border border-border bg-card transition-colors hover:bg-secondary shrink-0"
                  aria-label="Messages"
                >
                  <MessageSquare className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </Link>
              </>
            )}

            {/* Auth Buttons / Profile Pill & Dropdown */}
            {loading ? (
              <div className="h-8 lg:h-9 w-20 lg:w-24 rounded-full bg-secondary animate-pulse shrink-0" />
            ) : user ? (
              <div className="hidden items-center gap-1.5 sm:flex relative shrink-0" ref={userDropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsUserDropdownOpen((prev) => !prev)}
                  className="flex h-8 lg:h-9 items-center gap-1.5 lg:gap-2 rounded-full border border-border bg-card pl-1 pr-2 xl:pr-3 transition-all hover:bg-secondary hover:border-border/80 cursor-pointer focus:outline-none"
                  aria-expanded={isUserDropdownOpen}
                >
                  <div className="flex items-center gap-1.5">
                    <img
                      src={
                        resolveImageUrl(profile?.avatarUrl) ||
                        getGenderAvatar(profile?.fullName || profile?.name || user?.email, profile?.gender, profile?.role)
                      }
                      alt=""
                      className="h-6 w-6 lg:h-7 lg:w-7 rounded-full object-cover border border-border/50"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = getGenderAvatar(profile?.fullName || profile?.name || user?.email, profile?.gender, profile?.role);
                      }}
                    />
                  </div>
                  <span className="max-w-[65px] lg:max-w-[85px] xl:max-w-[120px] truncate text-xs xl:text-sm font-medium text-foreground">
                    {profile?.fullName || profile?.name || user.email}
                  </span>
                  <ChevronDown className={`h-3.5 w-3.5 text-muted-foreground transition-transform duration-200 ${isUserDropdownOpen ? "rotate-180" : ""}`} />
                </button>

                {/* DROPDOWN MENU */}
                <AnimatePresence>
                  {isUserDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.92, y: -6 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.94, y: -6 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute right-0 top-12 z-50 w-64 rounded-3xl border border-border/80 bg-popover/95 backdrop-blur-xl p-2.5 origin-top-right"
                    >
                      <div className="px-3 py-2 border-b border-border/50 mb-1.5 flex items-center gap-2.5">
                      <img
                        src={
                          resolveImageUrl(profile?.avatarUrl) ||
                          getGenderAvatar(profile?.fullName || profile?.name || user?.email, profile?.gender, profile?.role)
                        }
                        alt=""
                        className="h-9 w-9 rounded-full object-cover border border-border/60"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-foreground truncate">
                          {profile?.fullName || profile?.name || "User"}
                        </div>
                        <div className="text-[10px] text-muted-foreground truncate flex items-center gap-1">
                          <span className="capitalize font-semibold text-primary">{profile?.role || "Brand"}</span> • @{profile?.handle?.replace("@", "") || "user"}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-0.5 text-xs font-medium">
                      <Link
                        to={dashboardBaseUrl}
                        onClick={() => {
                          setIsUserDropdownOpen(false);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-secondary/80 transition-colors"
                      >
                        <LayoutDashboard className="h-4 w-4 text-[#111111] dark:text-white" />
                        <span>Overview Dashboard</span>
                      </Link>

                      {profile?.role === "creator" ? (
                        <Link
                          to="/collaborations"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-secondary/80 transition-colors font-semibold"
                        >
                          <Briefcase className="h-4 w-4 text-[#111111] dark:text-white" />
                          <span>My Work & Deliverables</span>
                        </Link>
                      ) : (
                        <Link
                          to="/collaborations"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-secondary/80 transition-colors font-semibold"
                        >
                          <Briefcase className="h-4 w-4 text-[#111111] dark:text-white" />
                          <span>Campaign Work & Deliverables</span>
                        </Link>
                      )}

                      <Link
                        to={`${dashboardBaseUrl}?tab=subscription`}
                        onClick={() => setIsUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-secondary/80 transition-colors"
                      >
                        <Star className="h-4 w-4 text-[#111111] dark:text-white" />
                        <span>{profile?.role === "brand" ? "Add-on Services & Packages" : "Packages & Plan"}</span>
                      </Link>

                      <Link
                        to={`${dashboardBaseUrl}?tab=offers`}
                        onClick={() => setIsUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-secondary/80 transition-colors"
                      >
                        <Sparkles className="h-4 w-4 text-[#111111] dark:text-white" />
                        <span>Special Offers & Deals</span>
                      </Link>

                      <Link
                        to={`${dashboardBaseUrl}?tab=wallet`}
                        onClick={() => setIsUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-secondary/80 transition-colors font-medium"
                      >
                        <Wallet className="h-4 w-4 text-[#111111] dark:text-white" />
                        <span>My Wallet</span>
                      </Link>

                      {profile?.role === "creator" ? (
                        <Link
                          to={`${dashboardBaseUrl}?tab=campaigns`}
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-secondary/80 transition-colors"
                        >
                          <Megaphone className="h-4 w-4 text-[#111111] dark:text-white" />
                          <span>Find Campaigns</span>
                        </Link>
                      ) : (
                        <Link
                          to={`${dashboardBaseUrl}?tab=campaigns`}
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-secondary/80 transition-colors"
                        >
                          <Megaphone className="h-4 w-4 text-[#111111] dark:text-white" />
                          <span>Campaigns & Escrow</span>
                        </Link>
                      )}

                      {profile?.handle && (
                        <Link
                          to={`/c/${profile.handle.replace("@", "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-secondary/80 transition-colors"
                        >
                          <Sparkles className="h-4 w-4 text-[#111111] dark:text-white" />
                          <span>Public Media Kit</span>
                        </Link>
                      )}

                      <div className="my-1 border-t border-border/50" />

                      <button
                        type="button"
                        onClick={() => {
                          setIsUserDropdownOpen(false);
                          handleSignOut();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-destructive hover:bg-destructive/10 transition-colors text-left"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              </div>
            ) : (
              <>
                <Link to="/login" className="hidden sm:block">
                  <Button variant="ghost" size="sm" className="rounded-full">
                    Sign in
                  </Button>
                </Link>
                <Link to="/register" className="hidden sm:block">
                  <Button
                    size="sm"
                    className="rounded-full gradient-sunset border-0 text-white hover:opacity-95"
                  >
                    Get started
                  </Button>
                </Link>
              </>
            )}

            {/* Mobile menu trigger */}
            <button
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-full border border-border"
              onClick={() => setOpen(!open)}
              aria-label="Menu"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Push Notification Permission Banner - Exactly flush directly under navbar */}
        {showPushBanner && user && (profile?.role === "creator" || pathname.startsWith("/dashboard/creator")) && (
          <div className="w-full bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-2 px-4 border-t border-blue-500/20">
            <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="bg-white/20 px-2 py-0.5 rounded-full text-[10px] font-bold">🔔 NEW</span>
                <span>Turn on notifications to get instant alerts whenever brands launch new campaigns!</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  size="sm"
                  disabled={enablingPush}
                  className="bg-white text-blue-700 hover:bg-slate-100 font-bold text-xs h-7 px-3 rounded-full cursor-pointer"
                  onClick={handleEnablePush}
                >
                  {enablingPush ? "Enabling..." : "Enable Notifications"}
                </Button>
                <button
                  className="hover:opacity-80 p-1 cursor-pointer"
                  onClick={() => setShowPushBanner(false)}
                  aria-label="Dismiss banner"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Mobile menu drawer */}
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="border-t border-border/80 lg:hidden bg-popover/95 backdrop-blur-xl overflow-hidden "
            >
              <div className="mx-auto max-w-7xl p-3.5 space-y-2">
                {/* User Profile Header Card if logged in */}
                {user && (
                  <div className="rounded-2xl border border-border/60 bg-card/60 p-3 mb-2 flex items-center gap-3">
                    <img
                      src={
                        resolveImageUrl(profile?.avatarUrl) ||
                        getGenderAvatar(profile?.fullName || profile?.name || user?.email, profile?.gender, profile?.role)
                      }
                      alt=""
                      className="h-10 w-10 rounded-full object-cover border border-border/60"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = getGenderAvatar(profile?.fullName || profile?.name || user?.email, profile?.gender, profile?.role);
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold text-foreground truncate">
                        {profile?.fullName || profile?.name || "User"}
                      </div>
                      <div className="text-xs text-muted-foreground truncate flex items-center gap-1.5">
                        <span className="capitalize font-semibold text-primary">{profile?.role || "Brand"}</span>
                        <span>•</span>
                        <span>@{profile?.handle?.replace("@", "") || "user"}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Base Navigation Links */}
                <div className="grid grid-cols-2 gap-1 pb-1">
                  {baseLinks.map((l) => {
                    const active = pathname === l.to;
                    return (
                      <Link
                        key={l.to}
                        to={l.to}
                        onClick={() => setOpen(false)}
                        className={`block rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                          active
                            ? "bg-secondary text-foreground font-bold"
                            : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                        }`}
                      >
                        {l.label}
                      </Link>
                    );
                  })}
                </div>

                {/* Authenticated Dashboard & Feature Links */}
                {user ? (
                  <div className="space-y-0.5 border-t border-border/50 pt-2 text-xs font-medium">
                    <Link
                      to={dashboardBaseUrl}
                      onClick={() => {
                        setOpen(false);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-secondary/80 transition-colors"
                    >
                      <LayoutDashboard className="h-4 w-4 text-[#111111] dark:text-white" />
                      <span>Overview Dashboard</span>
                    </Link>

                    {profile?.role === "creator" ? (
                      <Link
                        to="/collaborations"
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-secondary/80 transition-colors font-semibold"
                      >
                        <Briefcase className="h-4 w-4 text-[#111111] dark:text-white" />
                        <span>My Work & Deliverables</span>
                      </Link>
                    ) : (
                      <Link
                        to="/collaborations"
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-secondary/80 transition-colors font-semibold"
                      >
                        <Briefcase className="h-4 w-4 text-[#111111] dark:text-white" />
                        <span>Campaign Work & Deliverables</span>
                      </Link>
                    )}

                    <Link
                      to={`${dashboardBaseUrl}?tab=subscription`}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-secondary/80 transition-colors"
                    >
                      <Star className="h-4 w-4 text-[#111111] dark:text-white" />
                      <span>{profile?.role === "brand" ? "Add-on Services & Packages" : "Packages & Plan"}</span>
                    </Link>

                    <Link
                      to={`${dashboardBaseUrl}?tab=offers`}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-secondary/80 transition-colors"
                    >
                      <Sparkles className="h-4 w-4 text-[#111111] dark:text-white" />
                      <span>Special Offers & Deals</span>
                    </Link>

                    <Link
                      to={`${dashboardBaseUrl}?tab=wallet`}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-secondary/80 transition-colors"
                    >
                      <Wallet className="h-4 w-4 text-[#111111] dark:text-white" />
                      <span>My Wallet</span>
                    </Link>

                    {profile?.role === "creator" ? (
                      <Link
                        to={`${dashboardBaseUrl}?tab=campaigns`}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-secondary/80 transition-colors"
                      >
                        <Megaphone className="h-4 w-4 text-[#111111] dark:text-white" />
                        <span>Find Campaigns</span>
                      </Link>
                    ) : (
                      <Link
                        to={`${dashboardBaseUrl}?tab=campaigns`}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-secondary/80 transition-colors"
                      >
                        <Megaphone className="h-4 w-4 text-[#111111] dark:text-white" />
                        <span>Campaigns & Escrow</span>
                      </Link>
                    )}

                    {profile?.handle && (
                      <Link
                        to={`/c/${profile.handle.replace("@", "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-foreground hover:bg-secondary/80 transition-colors"
                      >
                        <Sparkles className="h-4 w-4 text-[#111111] dark:text-white" />
                        <span>Public Media Kit</span>
                      </Link>
                    )}

                    <div className="my-1 border-t border-border/50" />

                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        handleSignOut();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-destructive hover:bg-destructive/10 transition-colors text-left"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2 pt-2 border-t border-border/50">
                    <Link
                      to="/login"
                      className="flex-1"
                      onClick={() => setOpen(false)}
                    >
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full rounded-full"
                      >
                        Sign in
                      </Button>
                    </Link>
                    <Link
                      to="/register"
                      className="flex-1"
                      onClick={() => setOpen(false)}
                    >
                      <Button
                        size="sm"
                        className="w-full rounded-full gradient-sunset border-0 text-white"
                      >
                        Get started
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Spacer for push notification banner when visible so page content sits smoothly beneath it */}
      {showPushBanner && user && (profile?.role === "creator" || pathname.startsWith("/dashboard/creator")) && (
        <div className="h-10 sm:h-9 shrink-0" />
      )}

      {/* Logout Modal */}
      <AnimatePresence>
        {showLogoutModal && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center px-4">
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              aria-label="Close logout confirmation"
              className="absolute inset-0 bg-background/80 backdrop-blur-sm"
              onClick={() => setShowLogoutModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-sm rounded-3xl border border-border bg-card p-6 text-center "
            >
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full gradient-sunset text-white ">
                <LogOut className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-foreground">
                Are you sure you want to logout?
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                You can sign in again anytime.
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  className="min-w-24 rounded-full border-primary/30 bg-white/10 text-foreground hover:bg-accent/40 cursor-pointer"
                  onClick={() => setShowLogoutModal(false)}
                >
                  No
                </Button>
                <Button
                  type="button"
                  className="min-w-24 rounded-full gradient-sunset border-0 text-white hover:opacity-95 cursor-pointer"
                  onClick={confirmSignOut}
                >
                  Yes
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}