import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  MessageSquare,
  Settings,
  LogOut,
  Moon,
  Sun,
  Sparkles,
  Menu,
  X,
  Shield,
  ClipboardCheck,
  CreditCard,
  FileText,
  VideoIcon,
  Lightbulb,
  Megaphone,
  Tag,
  CalendarCheck,
  Gift,
  HelpCircle,
  Image as ImageIcon,
  Plus,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useTheme } from "./theme-provider";
import { Button } from "./ui/button";
import { Toaster } from "./ui/sonner";
import { toast } from "sonner";
import api from "../lib/axios";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { ChevronDown } from "lucide-react";
import { ThemeProvider } from "./theme-provider";
import { AdminGuard } from "./admin-guard";
import { Separator } from "./ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";


const navLinks = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/campaigns", label: "Campaigns", icon: Megaphone },
  { to: "/bookings", label: "Bookings", icon: CalendarCheck },
  { to: "/users", label: "Users", icon: Users },
  { to: "/conversations", label: "Conversations", icon: MessageSquare },
  { to: "/tasks", label: "Tasks", icon: ClipboardCheck },
  { to: "/payments", label: "Payments", icon: CreditCard },
  { to: "/subscriptions", label: "Subscriptions", icon: Sparkles },
  { to: "/client-reviews", label: "Client Reviews", icon: VideoIcon },
  { to: "/inquiries", label: "Inquiries & Support", icon: HelpCircle },
  { to: "/blogs", label: "Blogs", icon: FileText },
  { to: "/protips", label: "ProTips", icon: Lightbulb },
  { to: "/notifications", label: "Notifications", icon: Megaphone },
  { to: "/offers", label: "Creator Offers", icon: Tag },
  { to: "/referrals", label: "Refer & Earn", icon: Gift },
  { to: "/settings", label: "Settings", icon: Settings },
];

function getEventIcon(type) {
  switch (type) {
    case "signup": return UserPlus;
    case "collaboration": return Handshake;
    case "payment": return CreditCard;
    case "subscription_upgrade_requested": return Sparkles;
    case "deleted": return UserX;
    case "suspended": return UserMinus;
    default: return CheckCircle;
  }
}

function getEventColor(type) {
  switch (type) {
    case "signup": return "text-emerald-500 bg-emerald-500/10";
    case "collaboration": return "text-violet-500 bg-violet-500/10";
    case "payment": return "text-amber-500 bg-amber-500/10";
    case "subscription_upgrade_requested": return "text-pink-500 bg-pink-500/10";
    case "deleted": return "text-red-500 bg-red-500/10";
    case "suspended": return "text-orange-500 bg-orange-500/10";
    default: return "text-primary bg-primary/10";
  }
}

function timeAgo(timestamp) {
  const diff = Date.now() - timestamp;
  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  if (hrs < 24) return `${hrs}h ago`;
  return `${days}d ago`;
}

function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [events, setEvents] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(false);
  const panelRef = useRef(null);
  const lastSeenRef = useRef(localStorage.getItem("admin_notif_seen") || "0");

  const fetchActivity = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/admin/activity?limit=40");
      if (res.data.success) {
        const data = res.data.data || [];
        setEvents(data);
        const lastSeen = parseInt(lastSeenRef.current) || 0;
        const newCount = data.filter((e) => e.timestamp > lastSeen).length;
        setUnread(newCount);
      }
    } catch (err) {
      // silently fail — bell is non-critical
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchActivity();
    const interval = setInterval(fetchActivity, 30000);
    return () => clearInterval(interval);
  }, [fetchActivity]);

  useEffect(() => {
    function handleClick(e) {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  const handleOpen = () => {
    setOpen((o) => !o);
    if (!open) {
      const now = Date.now().toString();
      localStorage.setItem("admin_notif_seen", now);
      lastSeenRef.current = now;
      setUnread(0);
    }
  };

  return (
    <div className="relative" ref={panelRef}>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={handleOpen}
              className="relative flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <Bell className="h-4 w-4" />
              {unread > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-white">
                  {unread > 9 ? "9+" : unread}
                </span>
              )}
            </button>
          </TooltipTrigger>
          <TooltipContent side="right">Notifications</TooltipContent>
        </Tooltip>
      </TooltipProvider>

      {open && (
        <div className="absolute left-full top-0 ml-3 z-50 w-80 rounded-2xl border border-border bg-card shadow-2xl flex flex-col overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-primary" />
              <span className="font-semibold text-sm">Activity Feed</span>
              {unread > 0 && (
                <span className="flex h-4 px-1.5 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-white">
                  {unread} new
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button onClick={fetchActivity} className="text-xs text-primary hover:underline">
                Refresh
              </button>
              <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[440px]">
            {loading && events.length === 0 ? (
              <div className="flex flex-col gap-3 p-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-lg bg-secondary animate-pulse shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3 w-32 rounded bg-secondary animate-pulse" />
                      <div className="h-2.5 w-48 rounded bg-secondary animate-pulse" />
                    </div>
                  </div>
                ))}
              </div>
            ) : events.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center px-4">
                <Bell className="h-8 w-8 text-muted-foreground/30 mb-2" />
                <p className="text-sm text-muted-foreground">No recent activity</p>
                <p className="text-xs text-muted-foreground/60 mt-1">
                  Events will appear here as users interact on the platform
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {events.map((event) => {
                  const Icon = getEventIcon(event.type);
                  const colorClass = getEventColor(event.type);
                  const isNew = event.timestamp > (parseInt(lastSeenRef.current) || 0);
                  return (
                    <div
                      key={event.id}
                      className={`flex items-start gap-3 px-4 py-3 transition-colors hover:bg-secondary/40 ${
                        isNew ? "bg-primary/5" : ""
                      }`}
                    >
                      <div className={`flex h-8 w-8 items-center justify-center rounded-lg shrink-0 ${colorClass}`}>
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold text-foreground truncate">
                            {event.title}
                          </p>
                          {isNew && (
                            <span className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                          {event.body}
                        </p>
                        <p className="text-[10px] text-muted-foreground/60 mt-1">
                          {timeAgo(event.timestamp)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {events.length > 0 && (
            <div className="border-t border-border px-4 py-2 text-center">
              <p className="text-[10px] text-muted-foreground">
                {events.length} events · Auto-refreshes every 30s
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SidebarContent({ onItemClick, onOpenAnnouncement, announcementEnabled, onOpenBanners }) {
  const [verificationOpen, setVerificationOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { theme, toggle } = useTheme();

  const handleSignOut = () => {
    localStorage.removeItem("admin_authed");
    sessionStorage.removeItem("admin_authed");
    if (onItemClick) onItemClick();
    navigate("/");
  };

  return (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-6">
        <img
          src="/pravixo-fevi.png"
          alt="Pravixo"
          className="h-10 w-10 rounded-xl object-contain shadow-sm"
        />
        <div>
          <span className="font-display text-lg font-bold tracking-tight">Pravixo</span>
          <div className="flex items-center gap-1.5">
            <Shield className="h-3 w-3 text-primary" />
            <span className="text-[10px] font-semibold uppercase tracking-wider text-primary">
              Admin
            </span>
          </div>
        </div>
      </div>

      {/* Prominent Announcement & Home Banners Buttons */}
      <div className="px-3 pb-3 space-y-2">
        <button
          type="button"
          onClick={() => {
            if (onItemClick) onItemClick();
            onOpenAnnouncement?.();
          }}
          className="flex w-full items-center justify-between rounded-xl border border-primary/30 bg-primary/10 px-3 py-2.5 text-sm font-semibold text-primary hover:bg-primary/15 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            <Megaphone className="h-4 w-4" />
            <span>Announcement</span>
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
              announcementEnabled
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {announcementEnabled ? "ON" : "OFF"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (onItemClick) onItemClick();
            onOpenBanners?.();
          }}
          className="flex w-full items-center justify-between rounded-xl border border-border bg-secondary/50 px-3 py-2.5 text-sm font-semibold text-foreground hover:bg-secondary transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            <ImageIcon className="h-4 w-4 text-primary" />
            <span>Home Banners</span>
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Creator / Brand
          </span>
        </button>
      </div>

      <Separator />

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
        {/* Verification Requests accordion — kept right at the top for quick access */}
        <div className="space-y-1">
          <button
            onClick={() => setVerificationOpen(!verificationOpen)}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
              pathname.startsWith("/verification-requests")
                ? "gradient-sunset text-white shadow-glow"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            <div className="flex items-center gap-3">
              <Shield className="h-4 w-4" />
              <span>Verification Requests</span>
            </div>
            {verificationOpen ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>

          {verificationOpen && (
            <div className="ml-8 space-y-1">
              <Link
                to="/verification-requests/creators"
                onClick={() => onItemClick && onItemClick()}
                className={`block rounded-lg px-3 py-2 text-sm ${
                  pathname === "/verification-requests/creators"
                    ? "gradient-sunset text-white shadow-glow"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                Creator Requests
              </Link>
              <Link
                to="/verification-requests/brands"
                onClick={() => onItemClick && onItemClick()}
                className={`block rounded-lg px-3 py-2 text-sm ${
                  pathname === "/verification-requests/brands"
                    ? "gradient-sunset text-white shadow-glow"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                Brand Requests
              </Link>
            </div>
          )}
        </div>

        {navLinks.map((link) => {
          const active =
            pathname === link.to ||
            (link.to !== "/dashboard" && pathname.startsWith(link.to));
          return (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => onItemClick && onItemClick()}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                active
                  ? "gradient-sunset text-white shadow-glow"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <Separator />

      {/* Bottom actions */}
      <div className="space-y-1 px-3 py-4">
        {/* Notification Bell row */}
        <div className="flex items-center gap-3 rounded-xl px-3 py-2">
          <span className="text-sm font-medium text-muted-foreground text-xs">Notifications on Dashboard ↗</span>
        </div>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={toggle}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
                {theme === "dark" ? "Light mode" : "Dark mode"}
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Toggle theme</TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <button
          onClick={handleSignOut}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </div>
  );
}

function AdminShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [announcementOpen, setAnnouncementOpen] = useState(false);
  const [announcementLoading, setAnnouncementLoading] = useState(false);
  const [announcementSaving, setAnnouncementSaving] = useState(false);
  const [savedEnabled, setSavedEnabled] = useState(false);
  const [announcementForm, setAnnouncementForm] = useState({
    enabled: false,
    title: "Announcement",
    message: "",
    linkUrl: "",
    linkText: "",
  });

  const [bannersOpen, setBannersOpen] = useState(false);
  const [activeBannerRole, setActiveBannerRole] = useState("creator");
  const [bannersSaving, setBannersSaving] = useState(false);
  const [bannerFile, setBannerFile] = useState(null);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [roleBanners, setRoleBanners] = useState({
    creator: {
      enabled: true,
      badge: "Creator Hub",
      title: "",
      subtitle: "",
      details: "",
      imageUrl: "",
      ctaLabel: "",
      ctaUrl: "",
      slides: [{ badge: "Creator Hub", title: "", subtitle: "", details: "", imageUrl: "", ctaLabel: "", ctaUrl: "" }],
    },
    brand: {
      enabled: true,
      badge: "Brand Studio",
      title: "",
      subtitle: "",
      details: "",
      imageUrl: "",
      ctaLabel: "",
      ctaUrl: "",
      slides: [{ badge: "Brand Studio", title: "", subtitle: "", details: "", imageUrl: "", ctaLabel: "", ctaUrl: "" }],
    },
  });

  const getActiveSlides = (role) => {
    const rb = roleBanners[role] || {};
    if (Array.isArray(rb.slides) && rb.slides.length > 0) return rb.slides;
    return [
      {
        badge: rb.badge || "",
        title: rb.title || "",
        subtitle: rb.subtitle || "",
        details: rb.details || "",
        imageUrl: rb.imageUrl || "",
        ctaLabel: rb.ctaLabel || "",
        ctaUrl: rb.ctaUrl || "",
      },
    ];
  };

  const updateCurrentSlide = (patch) => {
    setRoleBanners((prev) => {
      const rb = prev[activeBannerRole] || {};
      const slides = getActiveSlides(activeBannerRole).map((s, i) =>
        i === activeSlideIdx ? { ...s, ...patch } : s
      );
      return {
        ...prev,
        [activeBannerRole]: {
          ...rb,
          ...(activeSlideIdx === 0 ? patch : {}),
          slides,
        },
      };
    });
  };

  const handleAddBannerSlide = () => {
    const blank = {
      badge: activeBannerRole === "creator" ? "Creator Hub" : "Brand Studio",
      title: "",
      subtitle: "",
      details: "",
      imageUrl: "",
      ctaLabel: activeBannerRole === "creator" ? "Explore Campaigns" : "Browse Creators",
      ctaUrl: activeBannerRole === "creator" ? "/dashboard/creator?tab=campaigns" : "/browse?role=creator",
    };
    setRoleBanners((prev) => {
      const rb = prev[activeBannerRole] || {};
      const nextSlides = [...getActiveSlides(activeBannerRole), blank];
      setActiveSlideIdx(nextSlides.length - 1);
      return {
        ...prev,
        [activeBannerRole]: { ...rb, slides: nextSlides },
      };
    });
    setBannerFile(null);
  };

  const handleRemoveBannerSlide = (idxToRemove) => {
    setRoleBanners((prev) => {
      const rb = prev[activeBannerRole] || {};
      const cur = getActiveSlides(activeBannerRole);
      if (cur.length <= 1) return prev;
      const nextSlides = cur.filter((_, i) => i !== idxToRemove);
      setActiveSlideIdx((i) => Math.max(0, Math.min(i, nextSlides.length - 1)));
      return {
        ...prev,
        [activeBannerRole]: { ...rb, ...nextSlides[0], slides: nextSlides },
      };
    });
    setBannerFile(null);
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.get(`/role-banners?t=${Date.now()}`);
        if (active && res.data?.success && res.data?.data) {
          setRoleBanners(res.data.data);
        }
      } catch {
        // ignore
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSaveRoleBanner = async (e) => {
    e.preventDefault();
    const current = roleBanners[activeBannerRole] || {};
    const slides = getActiveSlides(activeBannerRole);
    try {
      setBannersSaving(true);
      const fd = new FormData();
      fd.append("enabled", String(Boolean(current.enabled)));
      fd.append("slides", JSON.stringify(slides));
      fd.append("slideIndex", String(activeSlideIdx));
      if (bannerFile) {
        fd.append("image", bannerFile);
      }
      const res = await api.put(`/role-banners/${activeBannerRole}`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (res.data?.success && res.data?.data) {
        setRoleBanners((prev) => ({
          ...prev,
          [activeBannerRole]: res.data.data,
        }));
        setBannerFile(null);
        toast.success(
          `${activeBannerRole === "creator" ? "Creator" : "Brand"} home banner slider saved (${res.data.data.slides?.length || 1} slide(s))!`
        );
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to save home banner");
    } finally {
      setBannersSaving(false);
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setAnnouncementLoading(true);
        const res = await api.get(`/announcement?t=${Date.now()}`);
        if (active && res.data?.success && res.data?.data) {
          const isEnabled = Boolean(res.data.data.enabled);
          setSavedEnabled(isEnabled);
          setAnnouncementForm({
            enabled: isEnabled,
            title: res.data.data.title || "Announcement",
            message: res.data.data.message || "",
            linkUrl: res.data.data.linkUrl || "",
            linkText: res.data.data.linkText || "",
          });
        }
      } catch {
        // ignore initial load error
      } finally {
        if (active) setAnnouncementLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleToggleAnnouncement = async () => {
    const nextEnabled = !announcementForm.enabled;
    if (nextEnabled && !announcementForm.message.trim()) {
      setAnnouncementForm((prev) => ({ ...prev, enabled: true }));
      return;
    }
    const nextForm = { ...announcementForm, enabled: nextEnabled };
    setAnnouncementForm(nextForm);
    try {
      setAnnouncementSaving(true);
      const res = await api.put("/announcement", nextForm);
      if (res.data?.success) {
        setSavedEnabled(nextEnabled);
        toast.success(
          nextEnabled
            ? "Announcement is now LIVE on the site!"
            : "Announcement turned OFF on the site."
        );
      }
    } catch (err) {
      setAnnouncementForm((prev) => ({ ...prev, enabled: !nextEnabled }));
      toast.error(err?.response?.data?.message || "Failed to update announcement");
    } finally {
      setAnnouncementSaving(false);
    }
  };

  const handleSaveAnnouncement = async (e) => {
    e.preventDefault();
    if (announcementForm.enabled && !announcementForm.message.trim()) {
      toast.error("Please enter announcement details before turning it ON.");
      return;
    }
    try {
      setAnnouncementSaving(true);
      const res = await api.put("/announcement", announcementForm);
      if (res.data?.success) {
        setSavedEnabled(Boolean(announcementForm.enabled));
        toast.success(
          announcementForm.enabled
            ? "Announcement is now LIVE on the site!"
            : "Announcement turned OFF."
        );
        setAnnouncementOpen(false);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to save announcement");
    } finally {
      setAnnouncementSaving(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border bg-card lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          <SidebarContent
            onOpenAnnouncement={() => setAnnouncementOpen(true)}
            announcementEnabled={savedEnabled}
            onOpenBanners={() => setBannersOpen(true)}
          />
        </div>
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] border-r border-border bg-card transition-transform duration-300 ease-in-out lg:hidden ${
          mobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        <SidebarContent
          onItemClick={() => setMobileOpen(false)}
          onOpenAnnouncement={() => setAnnouncementOpen(true)}
          announcementEnabled={savedEnabled}
          onOpenBanners={() => setBannersOpen(true)}
        />
      </aside>

      {/* Main content */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Mobile header */}
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-border bg-background/80 px-4 backdrop-blur lg:hidden">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 rounded-xl"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
            <div className="flex items-center gap-2">
              <img
                src="/pravixo-fevi.png"
                alt="Pravixo"
                className="h-7 w-7 rounded-lg object-contain"
              />
              <span className="font-display text-sm font-bold">Pravixo Admin</span>
            </div>
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={() => setAnnouncementOpen(true)}
            className="gap-1.5 rounded-full border-primary/30 text-xs font-semibold text-primary"
          >
            <Megaphone className="h-3.5 w-3.5" />
            <span>Announcement</span>
            <span
              className={`h-2 w-2 rounded-full ${
                savedEnabled ? "bg-emerald-500" : "bg-muted-foreground/40"
              }`}
            />
          </Button>
        </header>

        <main className="flex-1 overflow-y-auto overflow-x-hidden">
          <Outlet />
        </main>
      </div>

      {/* Site-wide Top Announcement Editor Modal */}
      <Dialog open={announcementOpen} onOpenChange={setAnnouncementOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-primary" />
              Site Top Announcement
            </DialogTitle>
            <DialogDescription>
              Turn on to display a scrolling announcement banner across the top of the Pravixo website.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveAnnouncement} className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/40 p-3.5">
              <div>
                <p className="text-sm font-semibold text-foreground">Show Announcement on Site</p>
                <p className="text-xs text-muted-foreground">
                  {announcementForm.enabled
                    ? "Currently visible at the top of the website"
                    : "Currently hidden from visitors"}
                </p>
              </div>
              <button
                type="button"
                disabled={announcementSaving}
                onClick={handleToggleAnnouncement}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                  announcementForm.enabled ? "bg-primary" : "bg-muted-foreground/30"
                }`}
                aria-label="Toggle announcement"
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                    announcementForm.enabled ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ann-title">Badge Label</Label>
              <Input
                id="ann-title"
                placeholder="Announcement"
                value={announcementForm.title}
                onChange={(e) =>
                  setAnnouncementForm((prev) => ({ ...prev, title: e.target.value }))
                }
                disabled={announcementLoading}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="ann-message">Announcement Slides (rotates every 5s) *</Label>
                <button
                  type="button"
                  onClick={() =>
                    setAnnouncementForm((prev) => ({
                      ...prev,
                      message: prev.message ? `${prev.message}\n` : "",
                    }))
                  }
                  className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Slide
                </button>
              </div>
              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {(announcementForm.message ? announcementForm.message.split("\n") : [""]).map(
                  (line, idx, arr) => {
                    const pipeIdx = line.indexOf("|");
                    const slideText = pipeIdx !== -1 ? line.slice(0, pipeIdx) : line;
                    const slideUrl = pipeIdx !== -1 ? line.slice(pipeIdx + 1) : "";

                    const updateSlide = (nextText, nextUrl) => {
                      const next = [...arr];
                      next[idx] = nextUrl.trim()
                        ? `${nextText}|${nextUrl}`
                        : nextText;
                      setAnnouncementForm((prev) => ({
                        ...prev,
                        message: next.join("\n"),
                      }));
                    };

                    return (
                      <div key={idx} className="flex items-center gap-2">
                        <Input
                          id={idx === 0 ? "ann-message" : undefined}
                          placeholder={`Announcement ${idx + 1}...`}
                          value={slideText}
                          onChange={(e) => updateSlide(e.target.value, slideUrl)}
                          disabled={announcementLoading}
                          className="flex-1"
                        />
                        <Input
                          placeholder="/how-it-works"
                          value={slideUrl}
                          onChange={(e) => updateSlide(slideText, e.target.value)}
                          disabled={announcementLoading}
                          className="w-32 sm:w-40 text-xs"
                        />
                        {arr.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const next = arr.filter((_, i) => i !== idx);
                              setAnnouncementForm((prev) => ({
                                ...prev,
                                message: next.join("\n"),
                              }));
                            }}
                            className="shrink-0 p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                            aria-label="Remove slide"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    );
                  }
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="ann-link-url">Optional Link URL</Label>
                <Input
                  id="ann-link-url"
                  placeholder="/browse or /offers"
                  value={announcementForm.linkUrl}
                  onChange={(e) =>
                    setAnnouncementForm((prev) => ({ ...prev, linkUrl: e.target.value }))
                  }
                  disabled={announcementLoading}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ann-link-text">Optional Link Label</Label>
                <Input
                  id="ann-link-text"
                  placeholder="Explore now"
                  value={announcementForm.linkText}
                  onChange={(e) =>
                    setAnnouncementForm((prev) => ({ ...prev, linkText: e.target.value }))
                  }
                  disabled={announcementLoading}
                />
              </div>
            </div>

            {announcementForm.message.trim() && (
              <div className="rounded-lg bg-[#9B0E1D] dark:bg-[#1C1C1C] dark:border dark:border-[#E89609]/40 px-3 py-2 text-xs text-white flex items-center justify-between gap-2 overflow-hidden">
                <ChevronLeft className="h-3.5 w-3.5 shrink-0 opacity-80" />
                <span className="truncate font-semibold text-center flex-1">
                  {announcementForm.message.split("\n").find((l) => l.trim()) || ""}
                </span>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-80" />
              </div>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAnnouncementOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={announcementSaving}>
                {announcementSaving ? "Saving..." : "Save Announcement"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Role Home Banners Editor Modal (Creator & Brand) */}
      <Dialog
        open={bannersOpen}
        onOpenChange={(v) => {
          setBannersOpen(v);
          if (!v) setBannerFile(null);
        }}
      >
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ImageIcon className="h-5 w-5 text-primary" />
              Role Home Banners (Creator & Brand)
            </DialogTitle>
            <DialogDescription>
              Customize the home page banner and details shown when a Creator or Brand is logged in.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-wrap gap-2 border-b border-border pb-3">
            {["creator", "brand"].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setActiveBannerRole(r);
                  setActiveSlideIdx(0);
                  setBannerFile(null);
                }}
                className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  activeBannerRole === r
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-muted-foreground hover:text-foreground"
                }`}
              >
                {r === "creator" ? "Creator Home Banner" : "Brand Home Banner"}
              </button>
            ))}
          </div>

          {/* Slide Switcher Strip */}
          {(() => {
            const slides = getActiveSlides(activeBannerRole);
            const activeSlide = slides[activeSlideIdx] || slides[0] || {};
            return (
              <form onSubmit={handleSaveRoleBanner} className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-secondary/30 p-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {slides.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setActiveSlideIdx(idx);
                          setBannerFile(null);
                        }}
                        className={`rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                          activeSlideIdx === idx
                            ? "bg-primary text-primary-foreground"
                            : "bg-background border border-border text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        Slide {idx + 1}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={handleAddBannerSlide}
                      className="rounded-full border border-dashed border-primary/50 bg-primary/5 hover:bg-primary/15 px-3 py-1 text-xs font-bold text-primary transition-colors cursor-pointer"
                    >
                      + Add Slide
                    </button>
                  </div>
                  {slides.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveBannerSlide(activeSlideIdx)}
                      className="rounded-full bg-rose-500/10 hover:bg-rose-500/20 px-3 py-1 text-xs font-semibold text-rose-600 cursor-pointer"
                    >
                      Remove Slide {activeSlideIdx + 1}
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/40 p-3">
                  <div>
                    <p className="text-sm font-semibold">Show Banner Slider on {activeBannerRole === "creator" ? "Creator" : "Brand"} Home</p>
                    <p className="text-xs text-muted-foreground">
                      {roleBanners[activeBannerRole]?.enabled ? `Visible (${slides.length} slide${slides.length > 1 ? "s" : ""})` : "Hidden"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setRoleBanners((prev) => ({
                        ...prev,
                        [activeBannerRole]: {
                          ...prev[activeBannerRole],
                          enabled: !prev[activeBannerRole]?.enabled,
                        },
                      }))
                    }
                    className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                      roleBanners[activeBannerRole]?.enabled ? "bg-primary" : "bg-muted-foreground/30"
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                        roleBanners[activeBannerRole]?.enabled ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Badge Label (Slide {activeSlideIdx + 1})</Label>
                    <Input
                      value={activeSlide.badge || ""}
                      onChange={(e) => updateCurrentSlide({ badge: e.target.value })}
                      placeholder="Creator Hub / Brand Studio"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Banner Image (Upload or URL)</Label>
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setBannerFile(e.target.files?.[0] || null)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label>Or Image URL (Slide {activeSlideIdx + 1})</Label>
                  <Input
                    value={activeSlide.imageUrl || ""}
                    onChange={(e) => updateCurrentSlide({ imageUrl: e.target.value })}
                    placeholder="https://... (optional)"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Headline Title</Label>
                  <Input
                    value={activeSlide.title || ""}
                    onChange={(e) => updateCurrentSlide({ title: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Subtitle</Label>
                  <Input
                    value={activeSlide.subtitle || ""}
                    onChange={(e) => updateCurrentSlide({ subtitle: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Proper Details / Highlights (each line becomes a point)</Label>
                  <Textarea
                    rows={4}
                    value={activeSlide.details || ""}
                    onChange={(e) => updateCurrentSlide({ details: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>CTA Button Text</Label>
                    <Input
                      value={activeSlide.ctaLabel || ""}
                      onChange={(e) => updateCurrentSlide({ ctaLabel: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>CTA Button Link</Label>
                    <Input
                      value={activeSlide.ctaUrl || ""}
                      onChange={(e) => updateCurrentSlide({ ctaUrl: e.target.value })}
                    />
                  </div>
                </div>

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setBannersOpen(false)}>
                    Close
                  </Button>
                  <Button type="submit" disabled={bannersSaving}>
                    {bannersSaving ? "Saving..." : `Save ${activeBannerRole === "creator" ? "Creator" : "Brand"} Slider (${slides.length})`}
                  </Button>
                </DialogFooter>
              </form>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function AdminLayout() {
  return (
    <ThemeProvider>
      <AdminGuard>
        <AdminShell />
      </AdminGuard>
      <Toaster />
    </ThemeProvider>
  );
}
