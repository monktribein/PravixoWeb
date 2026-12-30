import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Award,
  BarChart3,
  Briefcase,
  Check,
  CheckCircle2,
  Clock,
  Columns,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Gift,
  IndianRupee,
  Layers,
  MapPin,
  Package,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
  UserX,
  Users,
  Wallet,
  X,
} from "lucide-react";

import api from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Badge } from "@/components/ui/Badge";
import { Textarea } from "@/components/ui/TextArea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { cn } from "@/lib/utils";
import { getGenderAvatar } from "@/utils/avatar";

const WORKSPACE_SECTIONS = [
  { id: "overview", label: "Overview", icon: Layers },
  { id: "all", label: "All Applicants", icon: Users },
  { id: "approved", label: "Approved Applicants", icon: UserCheck },
  { id: "declined", label: "Declined Applicants", icon: UserX },
  { id: "compare", label: "Creator Database", icon: Columns },
  { id: "deals", label: "Deal Allocation", icon: Briefcase },
  { id: "budget", label: "Budget Tracker", icon: Wallet },
  { id: "tracking", label: "Collaboration Tracking", icon: CheckCircle2 },
  { id: "reports", label: "Campaign Reports", icon: BarChart3 },
  { id: "history", label: "Activity History", icon: Activity },
];

const CAMPAIGN_STATUSES = [
  "Draft",
  "Live",
  "Applications Closed",
  "Selection in Progress",
  "Ongoing",
  "Completed",
  "Cancelled",
];

export default function CampaignWorkspace() {
  const { id: campaignId } = useParams();
  const navigate = useNavigate();

  const [section, setSection] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [workspace, setWorkspace] = useState(null);

  // Filters & search
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [tierFilter, setTierFilter] = useState("All");
  const [prefFilter, setPrefFilter] = useState("All");
  const [minFollowersFilter, setMinFollowersFilter] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  // Comparison selection
  const [compareIds, setCompareIds] = useState([]);

  // Profile Drawer & Decline Modal
  const [selectedProfileApp, setSelectedProfileApp] = useState(null);
  const [declineTargetApp, setDeclineTargetApp] = useState(null);
  const [declineReason, setDeclineReason] = useState("");
  const [internalNotesDraft, setInternalNotesDraft] = useState("");

  // Overview settings form
  const [workspaceStatusDraft, setWorkspaceStatusDraft] = useState("Live");
  const [objectivesDraft, setObjectivesDraft] = useState("");
  const [audienceDraft, setAudienceDraft] = useState("");
  const [termsDraft, setTermsDraft] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);

  // Deal Allocation Modal/Editor
  const [dealTargetApp, setDealTargetApp] = useState(null);
  const [dealForm, setDealForm] = useState({
    collaborationType: "Paid",
    agreedAmount: "",
    barterProductName: "",
    barterProductDescription: "",
    barterProductQuantity: 1,
    barterProductValue: "",
    barterDeliveryRequirements: "",
    reelsCount: 0,
    postsCount: 0,
    storiesCount: 0,
    videosCount: 0,
    otherDeliverables: "",
    submissionDeadline: "",
    publicationDeadline: "",
    usageRights: "",
    exclusivityTerms: "",
    additionalInstructions: "",
    workMode: "remote",
    paymentTiming: "after_delivery",
    remoteDeliveryDays: "",
    onsiteLocation: "",
    onsiteDate: "",
    onsiteTime: "",
    onsitePostShootDays: "",
    travelExpense: "",
  });
  const [savingDeal, setSavingDeal] = useState(false);

  // Collaboration Tracking feedback
  const [revisionModal, setRevisionModal] = useState(null); // { dealId, deliverableId, label }
  const [revisionFeedback, setRevisionFeedback] = useState("");

  const fetchWorkspace = useCallback(async () => {
    if (!campaignId) return;
    setLoading(true);
    try {
      const res = await api.get(`/workspace/${campaignId}`);
      const data = res?.data?.data || res?.data;
      setWorkspace(data);
      if (data?.campaign) {
        setWorkspaceStatusDraft(data.campaign.workspaceStatus || "Live");
        setObjectivesDraft(data.campaign.objectives || "");
        setAudienceDraft(data.campaign.targetAudience || "");
        setTermsDraft(data.campaign.termsConditions || "");
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to load campaign workspace");
    } finally {
      setLoading(false);
    }
  }, [campaignId]);

  useEffect(() => {
    fetchWorkspace();
  }, [fetchWorkspace]);

  const campaign = workspace?.campaign || null;
  const stats = workspace?.stats || {};
  const applications = workspace?.applications || [];
  const deals = workspace?.deals || [];
  const logs = workspace?.logs || [];

  const dealsByCreator = useMemo(() => {
    const map = new Map();
    for (const d of deals) map.set(String(d.creatorId), d);
    return map;
  }, [deals]);

  const filteredApplications = useMemo(() => {
    let list = [...applications];
    if (section === "approved") {
      list = list.filter((a) => a.status === "Approved");
    } else if (section === "declined") {
      list = list.filter((a) => a.status === "Declined" || a.status === "Withdrawn");
    } else if (statusFilter !== "All") {
      list = list.filter((a) => a.status === statusFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((a) => {
        const s = a.profileSnapshot || {};
        return (
          String(s.fullName || "").toLowerCase().includes(q) ||
          String(s.handle || "").toLowerCase().includes(q) ||
          String(s.category || "").toLowerCase().includes(q) ||
          String(s.location || "").toLowerCase().includes(q)
        );
      });
    }

    if (tierFilter !== "All") {
      list = list.filter((a) => (a.profileSnapshot?.tier || "Bronze") === tierFilter);
    }
    if (prefFilter === "Paid") {
      list = list.filter((a) => !a.profileSnapshot?.isBarterAllowed);
    } else if (prefFilter === "Barter") {
      list = list.filter((a) => Boolean(a.profileSnapshot?.isBarterAllowed));
    }
    if (minFollowersFilter) {
      const minF = Number(minFollowersFilter) || 0;
      list = list.filter((a) => Number(a.profileSnapshot?.totalFollowers || 0) >= minF);
    }

    if (sortBy === "followers_desc") {
      list.sort((a, b) => Number(b.profileSnapshot?.totalFollowers || 0) - Number(a.profileSnapshot?.totalFollowers || 0));
    } else if (sortBy === "price_asc") {
      list.sort((a, b) => Number(a.profileSnapshot?.startingPrice || 0) - Number(b.profileSnapshot?.startingPrice || 0));
    } else if (sortBy === "shortlisted") {
      list.sort((a, b) => Number(b.shortlisted) - Number(a.shortlisted));
    }

    return list;
  }, [applications, section, statusFilter, searchQuery, tierFilter, prefFilter, minFollowersFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredApplications.length / PAGE_SIZE));
  const paginatedApps = filteredApplications.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      await api.patch(`/workspace/${campaignId}/settings`, {
        workspaceStatus: workspaceStatusDraft,
        objectives: objectivesDraft,
        targetAudience: audienceDraft,
        termsConditions: termsDraft,
      });
      toast.success("Campaign workspace settings updated");
      fetchWorkspace();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update settings");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleUpdateApplication = async (appId, payload, successMsg) => {
    try {
      await api.patch(`/workspace/${campaignId}/applications/${appId}`, payload);
      toast.success(successMsg || "Application updated");
      fetchWorkspace();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update application");
    }
  };

  const openDealEditor = (app) => {
    const existing = dealsByCreator.get(String(app.creatorId));
    setDealTargetApp(app);
    setDealForm({
      collaborationType: existing?.collaborationType || "Paid",
      agreedAmount: existing?.agreedAmount ? String(existing.agreedAmount) : String(app.proposedRate || ""),
      barterProductName: existing?.barterProductName || "",
      barterProductDescription: existing?.barterProductDescription || "",
      barterProductQuantity: existing?.barterProductQuantity || 1,
      barterProductValue: existing?.barterProductValue ? String(existing.barterProductValue) : "",
      barterDeliveryRequirements: existing?.barterDeliveryRequirements || "",
      reelsCount: existing?.reelsCount ?? campaign?.deliverables?.reels ?? 0,
      postsCount: existing?.postsCount ?? campaign?.deliverables?.posts ?? 0,
      storiesCount: existing?.storiesCount ?? campaign?.deliverables?.stories ?? 0,
      videosCount: existing?.videosCount ?? campaign?.deliverables?.videos ?? 0,
      otherDeliverables: existing?.otherDeliverables || "",
      submissionDeadline: existing?.submissionDeadline
        ? new Date(existing.submissionDeadline).toISOString().split("T")[0]
        : "",
      publicationDeadline: existing?.publicationDeadline
        ? new Date(existing.publicationDeadline).toISOString().split("T")[0]
        : "",
      usageRights: existing?.usageRights || "",
      exclusivityTerms: existing?.exclusivityTerms || "",
      additionalInstructions: existing?.additionalInstructions || "",
      workMode: existing?.workMode || "remote",
      paymentTiming: existing?.paymentTiming || "after_delivery",
      remoteDeliveryDays: existing?.timelineDetails?.remoteDeliveryDays || "",
      onsiteLocation: existing?.timelineDetails?.onsiteLocation || "",
      onsiteDate: existing?.timelineDetails?.onsiteDate || "",
      onsiteTime: existing?.timelineDetails?.onsiteTime || "",
      onsitePostShootDays: existing?.timelineDetails?.onsitePostShootDays || "",
      travelExpense: existing?.timelineDetails?.travelExpense || "",
    });
  };

  const handleSaveDeal = async (sendOffer = false) => {
    if (!dealTargetApp) return;
    setSavingDeal(true);
    try {
      const res = await api.post(`/workspace/${campaignId}/deals`, {
        applicationId: dealTargetApp.id,
        creatorId: dealTargetApp.creatorId,
        ...dealForm,
        agreedAmount: Number(dealForm.agreedAmount || 0),
        barterProductValue: Number(dealForm.barterProductValue || 0),
        submissionDeadline: dealForm.submissionDeadline
          ? new Date(dealForm.submissionDeadline).getTime()
          : null,
        publicationDeadline: dealForm.publicationDeadline
          ? new Date(dealForm.publicationDeadline).getTime()
          : null,
        workMode: dealForm.workMode,
        paymentTiming: dealForm.paymentTiming,
        timelineDetails: {
          remoteDeliveryDays: dealForm.remoteDeliveryDays,
          onsiteLocation: dealForm.onsiteLocation,
          onsiteDate: dealForm.onsiteDate,
          onsiteTime: dealForm.onsiteTime,
          onsitePostShootDays: dealForm.onsitePostShootDays,
          travelExpense: dealForm.travelExpense,
        },
        sendOffer,
      });
      if (res?.data?.budgetWarning) {
        toast.warning(res.data.budgetWarning);
      } else {
        toast.success(sendOffer ? "Offer sent to creator!" : "Deal allocation saved");
      }
      setDealTargetApp(null);
      fetchWorkspace();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to save deal allocation");
    } finally {
      setSavingDeal(false);
    }
  };

  const handleDeliverableAction = async (dealId, deliverableId, action, extra = {}) => {
    try {
      await api.post(`/workspace/deals/${dealId}/deliverables`, {
        deliverableId,
        action,
        ...extra,
      });
      toast.success("Deliverable updated");
      fetchWorkspace();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update deliverable");
    }
  };

  const handleExportCsv = async () => {
    try {
      const res = await api.get(`/workspace/${campaignId}/export`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${(campaign?.title || "campaign").replace(/\s+/g, "-").toLowerCase()}-report.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Campaign report exported (CSV)");
    } catch {
      toast.error("Failed to export campaign report");
    }
  };

  if (loading && !workspace) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm text-muted-foreground">
        Loading Campaign Workspace...
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-lg font-bold">Campaign workspace not found or access denied.</p>
        <Button onClick={() => navigate("/dashboard/brand?tab=campaigns")} className="rounded-full">
          ← Back to Campaigns
        </Button>
      </div>
    );
  }

  const budgetPercent =
    stats.totalBudget > 0 ? Math.min(100, Math.round((stats.allocatedBudget / stats.totalBudget) * 100)) : 0;

  return (
    <div className="w-full min-h-[calc(100vh-105px)] bg-background pt-4 pb-12">
      {/* TOP HEADER */}
      <div className="border-b border-border/60 bg-card/80 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/dashboard/brand?tab=campaigns")}
              className="rounded-full h-8 px-3 text-xs cursor-pointer shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5 mr-1" /> Campaigns
            </Button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-display text-lg sm:text-xl font-bold truncate">
                  {campaign.title}
                </h1>
                <Badge className="rounded-full bg-[#BC1224]/10 dark:bg-[#E89609]/15 text-[#BC1224] dark:text-[#E89609] border border-[#BC1224]/30 dark:border-[#E89609]/30 text-[10px] font-bold">
                  {campaign.workspaceStatus || "Live"}
                </Badge>
                <Badge variant="outline" className="rounded-full text-[10px]">
                  {campaign.campaignType}
                </Badge>
              </div>
              <p className="text-[11px] text-muted-foreground truncate">
                Workspace ID: {campaign.id} • {campaign.category || "General"} • {campaign.location || "Pan India"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handleExportCsv}
              className="rounded-full text-xs h-8 px-3.5 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 mr-1.5" /> Export CSV / Excel
            </Button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-5 space-y-6">
        {/* DYNAMIC KPI STATS BAR */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {[
            { label: "Total Applicants", value: stats.totalApplicants ?? 0 },
            { label: "Approved Creators", value: stats.approvedCreators ?? 0, tone: "text-emerald-600" },
            { label: "Declined Creators", value: stats.declinedCreators ?? 0, tone: "text-red-500" },
            { label: "Pending Review", value: stats.pendingApplications ?? 0, tone: "text-amber-600" },
            { label: "Completed Collabs", value: stats.completedCollaborations ?? 0, tone: "text-emerald-600" },
            { label: "Paid Collabs", value: stats.paidCollaborations ?? 0 },
            { label: "Barter Collabs", value: stats.barterCollaborations ?? 0 },
            { label: "Total Budget", value: `₹${Number(stats.totalBudget || 0).toLocaleString()}` },
            { label: "Allocated (Paid)", value: `₹${Number(stats.allocatedBudget || 0).toLocaleString()}` },
            {
              label: "Remaining Budget",
              value: `₹${Number(stats.remainingBudget || 0).toLocaleString()}`,
              tone: Number(stats.remainingBudget || 0) < 0 ? "text-red-500" : "text-emerald-600",
            },
          ].map((k) => (
            <div key={k.label} className="rounded-2xl border border-border/60 bg-card p-3 shadow-xs">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground block">
                {k.label}
              </span>
              <span className={cn("font-display text-base sm:text-lg font-bold mt-0.5 block", k.tone || "text-foreground")}>
                {k.value}
              </span>
            </div>
          ))}
        </div>

        {/* MAIN 2-COLUMN WORKSPACE */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT SIDEBAR NAVIGATION */}
          <aside className="lg:col-span-3 rounded-2xl border border-border/70 bg-[#8F0D1B] dark:bg-[#1B1B1B] text-white p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
            {WORKSPACE_SECTIONS.map((s) => {
              const Icon = s.icon;
              const active = section === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setSection(s.id);
                    setPage(1);
                  }}
                  className={cn(
                    "shrink-0 lg:w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm transition-all cursor-pointer text-left whitespace-nowrap",
                    active
                      ? "bg-white text-[#8F0D1B] dark:bg-[#E89609] dark:text-[#111111] font-bold shadow-sm"
                      : "text-white/85 hover:bg-white/10 hover:text-white font-medium"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{s.label}</span>
                </button>
              );
            })}
          </aside>

          {/* RIGHT CONTENT AREA */}
          <div className="lg:col-span-9 min-w-0 space-y-5">
            {/* 1. OVERVIEW */}
            {section === "overview" && (
              <div className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border/50">
                  <div>
                    <h2 className="font-display text-lg font-bold">Campaign Overview &amp; Status</h2>
                    <p className="text-xs text-muted-foreground">Manage workspace status, objectives, target audience, and terms.</p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    Admin Status: {campaign.status}
                  </Badge>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs font-semibold">Workspace Status</Label>
                    <select
                      value={workspaceStatusDraft}
                      onChange={(e) => setWorkspaceStatusDraft(e.target.value)}
                      className="mt-1.5 w-full h-9 rounded-xl border border-border bg-background px-3 text-xs font-semibold"
                    >
                      {CAMPAIGN_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <Label className="text-xs font-semibold">Target Audience</Label>
                    <Input
                      value={audienceDraft}
                      onChange={(e) => setAudienceDraft(e.target.value)}
                      placeholder="e.g. Gen-Z & Millennials in Metro Cities"
                      className="mt-1.5 h-9 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-xs font-semibold">Campaign Objectives</Label>
                  <Textarea
                    value={objectivesDraft}
                    onChange={(e) => setObjectivesDraft(e.target.value)}
                    placeholder="Key goals, brand awareness targets, or conversion objectives..."
                    className="mt-1.5 text-xs min-h-[80px]"
                  />
                </div>

                <div>
                  <Label className="text-xs font-semibold">Campaign Terms &amp; Conditions</Label>
                  <Textarea
                    value={termsDraft}
                    onChange={(e) => setTermsDraft(e.target.value)}
                    placeholder="Usage rights, disclosure guidelines, exclusivity rules..."
                    className="mt-1.5 text-xs min-h-[80px]"
                  />
                </div>

                <div className="rounded-xl border border-border/60 bg-secondary/20 p-4 text-xs space-y-2">
                  <p className="font-bold text-foreground">Campaign Brief</p>
                  <p className="text-muted-foreground whitespace-pre-line">{campaign.description || "No description provided."}</p>
                </div>

                <Button
                  onClick={handleSaveSettings}
                  disabled={savingSettings}
                  className="rounded-full bg-[#BC1224] hover:bg-[#9E0F1E] dark:bg-[#E89609] text-white dark:text-[#111111] font-bold text-xs h-9 px-6 cursor-pointer"
                >
                  {savingSettings ? "Saving..." : "Save Workspace Settings"}
                </Button>
              </div>
            )}

            {/* 2, 3, 4. APPLICANTS (ALL / APPROVED / DECLINED) */}
            {(section === "all" || section === "approved" || section === "declined") && (
              <div className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-bold">
                    {section === "approved"
                      ? `Approved Applicants (${filteredApplications.length})`
                      : section === "declined"
                      ? `Declined Applicants (${filteredApplications.length})`
                      : `All Applicants (${filteredApplications.length})`}
                  </h2>
                </div>

                {/* Search & Filters */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                  <div className="relative lg:col-span-2">
                    <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                    <Input
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setPage(1);
                      }}
                      placeholder="Search creator name, handle, niche, city..."
                      className="pl-8 h-9 text-xs"
                    />
                  </div>
                  {section === "all" && (
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="h-9 rounded-xl border border-border bg-background px-2.5 text-xs"
                    >
                      <option value="All">All Statuses</option>
                      <option value="Pending">Pending</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Approved">Approved</option>
                      <option value="Declined">Declined</option>
                      <option value="Withdrawn">Withdrawn</option>
                    </select>
                  )}
                  <select
                    value={tierFilter}
                    onChange={(e) => setTierFilter(e.target.value)}
                    className="h-9 rounded-xl border border-border bg-background px-2.5 text-xs"
                  >
                    <option value="All">All Tiers</option>
                    <option value="Bronze">Bronze</option>
                    <option value="Silver">Silver</option>
                    <option value="Gold">Gold</option>
                    <option value="Platinum">Platinum</option>
                  </select>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="h-9 rounded-xl border border-border bg-background px-2.5 text-xs"
                  >
                    <option value="newest">Newest First</option>
                    <option value="shortlisted">Shortlisted First</option>
                    <option value="followers_desc">Followers (High–Low)</option>
                    <option value="price_asc">Starting Rate (Low–High)</option>
                  </select>
                </div>

                {/* Applicants List */}
                {paginatedApps.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border p-10 text-center text-xs text-muted-foreground">
                    No applications match the current filters.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {paginatedApps.map((app) => {
                      const snap = app.profileSnapshot || {};
                      const deal = dealsByCreator.get(String(app.creatorId));
                      const inCompare = compareIds.includes(app.id);
                      return (
                        <div key={app.id} className="rounded-2xl border border-border/70 bg-background/60 p-4 space-y-3">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div
                              onClick={() => {
                                setSelectedProfileApp(app);
                                setInternalNotesDraft(app.internalNotes || "");
                              }}
                              className="flex items-center gap-3 cursor-pointer group min-w-0"
                            >
                              <img
                                src={snap.avatarUrl || getGenderAvatar(snap.fullName, "male", "creator")}
                                alt={snap.fullName}
                                className="h-12 w-12 rounded-full object-cover border border-border shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-bold text-sm text-foreground group-hover:text-[#BC1224] dark:group-hover:text-[#E89609] truncate">
                                    {snap.fullName || "Creator"}
                                  </span>
                                  <Badge variant="secondary" className="text-[10px]">
                                    {snap.tier || "Bronze"}
                                  </Badge>
                                  <Badge
                                    variant="outline"
                                    className={cn(
                                      "text-[10px] font-bold",
                                      app.status === "Approved" && "text-emerald-600 border-emerald-500/30 bg-emerald-500/10",
                                      app.status === "Declined" && "text-red-500 border-red-500/30 bg-red-500/10",
                                      app.status === "Pending" && "text-amber-600 border-amber-500/30 bg-amber-500/10"
                                    )}
                                  >
                                    {app.status}
                                  </Badge>
                                  {app.shortlisted && (
                                    <Badge className="text-[10px] bg-amber-500/15 text-amber-600 border-amber-500/30">
                                      ★ Shortlisted
                                    </Badge>
                                  )}
                                </div>
                                <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                                  {[snap.handle, snap.category, snap.location].filter(Boolean).join(" • ")} •{" "}
                                  {Number(snap.totalFollowers || 0).toLocaleString()} followers
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedProfileApp(app);
                                  setInternalNotesDraft(app.internalNotes || "");
                                }}
                                className="h-7 text-[11px] rounded-full cursor-pointer"
                              >
                                <Eye className="h-3 w-3 mr-1" /> Profile
                              </Button>
                              {section === "declined" && app.status !== "Approved" && (
                                <Button
                                  size="sm"
                                  onClick={() => handleUpdateApplication(app.id, { status: "Approved" }, "Creator approved!")}
                                  className="h-7 text-[11px] rounded-full bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                                >
                                  Approve
                                </Button>
                              )}
                              {section === "approved" && app.status !== "Declined" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setDeclineTargetApp(app);
                                    setDeclineReason(app.rejectionReason || "");
                                  }}
                                  className="h-7 text-[11px] rounded-full text-red-500 border-red-500/30 hover:bg-red-500/10 cursor-pointer"
                                >
                                  Decline
                                </Button>
                              )}
                            </div>
                          </div>

                          {app.pitch && (
                            <p className="text-xs text-muted-foreground bg-card rounded-xl border border-border/50 p-2.5">
                              {app.pitch}
                            </p>
                          )}
                          {app.rejectionReason && (
                            <p className="text-[11px] text-red-500 bg-red-500/5 border border-red-500/20 rounded-xl px-3 py-1.5">
                              Decline Reason: {app.rejectionReason}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {totalPages > 1 && (
                  <div className="flex items-center justify-between pt-2 border-t border-border/40 text-xs">
                    <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                      Previous
                    </Button>
                    <span>
                      Page {page} of {totalPages}
                    </span>
                    <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                      Next
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* 5. CREATOR DATABASE & SIDE-BY-SIDE COMPARISON */}
            {section === "compare" && (
              <div className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-bold">Creator Database &amp; Comparison</h2>
                    <p className="text-xs text-muted-foreground">
                      Click + Compare on creators below to compare them side by side.
                    </p>
                  </div>
                  {compareIds.length > 0 && (
                    <Button size="sm" variant="outline" onClick={() => setCompareIds([])} className="rounded-full text-xs">
                      Clear Selection ({compareIds.length})
                    </Button>
                  )}
                </div>

                {(() => {
                  const rows =
                    compareIds.length > 0
                      ? applications.filter((a) => compareIds.includes(a.id))
                      : applications;
                  if (rows.length === 0) {
                    return (
                      <p className="text-xs text-muted-foreground py-8 text-center">
                        No creator records available for comparison yet.
                      </p>
                    );
                  }
                  return (
                    <div className="overflow-x-auto rounded-xl border border-border">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-secondary/50 text-muted-foreground uppercase text-[10px]">
                          <tr>
                            <th className="p-3">Creator</th>
                            <th className="p-3">Niche</th>
                            <th className="p-3">Tier</th>
                            <th className="p-3">Followers</th>
                            <th className="p-3">Location</th>
                            <th className="p-3">Starting Rate</th>
                            <th className="p-3">Preference</th>
                            <th className="p-3">Completed Collabs</th>
                            <th className="p-3">Rating</th>
                            <th className="p-3">Status</th>
                            <th className="p-3 text-right">Compare</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/60">
                          {rows.map((a) => {
                            const s = a.profileSnapshot || {};
                            const isSelectedForCompare = compareIds.includes(a.id);
                            return (
                              <tr key={a.id} className="hover:bg-secondary/20">
                                <td className="p-3 font-bold">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedProfileApp(a)}
                                    className="hover:underline text-left cursor-pointer"
                                  >
                                    {s.fullName || "Creator"}
                                  </button>
                                </td>
                                <td className="p-3">{s.category || "—"}</td>
                                <td className="p-3">{s.tier || "Bronze"}</td>
                                <td className="p-3 font-semibold">{Number(s.totalFollowers || 0).toLocaleString()}</td>
                                <td className="p-3">{s.location || "—"}</td>
                                <td className="p-3">₹{Number(s.startingPrice || 0).toLocaleString()}</td>
                                <td className="p-3">{s.isBarterAllowed ? "Paid + Barter" : "Paid"}</td>
                                <td className="p-3">{s.completedCollaborationsCount ?? 0}</td>
                                <td className="p-3">{s.avgRating > 0 ? `${s.avgRating} ★ (${s.reviewsCount})` : "N/A"}</td>
                                <td className="p-3 font-semibold">{a.status}</td>
                                <td className="p-3 text-right">
                                  <Button
                                    size="sm"
                                    variant={isSelectedForCompare ? "default" : "outline"}
                                    onClick={() =>
                                      setCompareIds((prev) =>
                                        prev.includes(a.id) ? prev.filter((x) => x !== a.id) : [...prev, a.id]
                                      )
                                    }
                                    className="h-7 text-[11px] rounded-full cursor-pointer"
                                  >
                                    {isSelectedForCompare ? "Comparing ✓" : "+ Compare"}
                                  </Button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* 6. DEAL ALLOCATION */}
            {section === "deals" && (
              <div className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6 space-y-4">
                <div>
                  <h2 className="font-display text-lg font-bold">Individual Deal Allocation</h2>
                  <p className="text-xs text-muted-foreground">
                    Assign custom Paid amounts or Barter products and deliverables to each approved creator.
                  </p>
                </div>

                {applications.filter((a) => a.status === "Approved").length === 0 ? (
                  <p className="text-xs text-muted-foreground py-8 text-center rounded-xl border border-dashed border-border">
                    Approve applicants first to allocate individual Paid or Barter deals.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {applications
                      .filter((a) => a.status === "Approved")
                      .map((app) => {
                        const s = app.profileSnapshot || {};
                        const deal = dealsByCreator.get(String(app.creatorId));
                        return (
                          <div key={app.id} className="rounded-2xl border border-border/70 bg-background/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-bold text-sm">{s.fullName}</span>
                                {deal ? (
                                  <>
                                    <Badge className="text-[10px] bg-[#BC1224]/10 text-[#BC1224] dark:bg-[#E89609]/15 dark:text-[#E89609]">
                                      {deal.collaborationType}
                                    </Badge>
                                    <Badge variant="outline" className="text-[10px]">
                                      {deal.offerStatus}
                                    </Badge>
                                  </>
                                ) : (
                                  <Badge variant="outline" className="text-[10px] text-muted-foreground">
                                    No Deal Assigned
                                  </Badge>
                                )}
                              </div>
                              {deal && (
                                <p className="text-xs text-muted-foreground mt-1">
                                  {deal.collaborationType === "Paid"
                                    ? `Agreed Payment: ₹${deal.agreedAmount.toLocaleString()}`
                                    : `Barter: ${deal.barterProductName} (Qty ${deal.barterProductQuantity} • Value ₹${deal.barterProductValue.toLocaleString()})`}
                                  {" • "}
                                  Deliverables: {deal.reelsCount} Reels, {deal.postsCount} Posts, {deal.storiesCount} Stories, {deal.videosCount} Videos
                                </p>
                              )}
                              {deal?.creatorCounterNote && (
                                <p className="text-[11px] text-amber-600 mt-1">
                                  Creator Note: {deal.creatorCounterNote}
                                  {deal.creatorCounterAmount ? ` (Requested ₹${deal.creatorCounterAmount.toLocaleString()})` : ""}
                                </p>
                              )}
                            </div>

                            <Button
                              size="sm"
                              onClick={() => openDealEditor(app)}
                              className="rounded-full bg-[#BC1224] hover:bg-[#9E0F1E] text-white text-xs h-8 px-4 shrink-0 cursor-pointer"
                            >
                              {deal ? "Manage / Send Offer" : "Create Offer"}
                            </Button>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            )}

            {/* 7. BUDGET TRACKER */}
            {section === "budget" && (
              <div className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6 space-y-5">
                <div>
                  <h2 className="font-display text-lg font-bold">Campaign Budget Tracker</h2>
                  <p className="text-xs text-muted-foreground">
                    Cash expenditure is tracked separately from Barter product values.
                  </p>
                </div>

                {Number(stats.remainingBudget || 0) < 0 && (
                  <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 flex items-center gap-2 text-xs text-red-600 font-semibold">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    Allocated paid budget exceeds your total campaign budget by ₹{Math.abs(stats.remainingBudget).toLocaleString()}.
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Paid Budget Utilization</span>
                    <span>{budgetPercent}%</span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-secondary overflow-hidden">
                    <div
                      className={cn(
                        "h-full transition-all",
                        Number(stats.remainingBudget || 0) < 0 ? "bg-red-500" : "bg-[#BC1224] dark:bg-[#E89609]"
                      )}
                      style={{ width: `${budgetPercent}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-xl border border-border p-3">
                    <span className="text-[10px] text-muted-foreground block">Total Campaign Budget</span>
                    <span className="text-base font-bold">₹{Number(stats.totalBudget || 0).toLocaleString()}</span>
                  </div>
                  <div className="rounded-xl border border-border p-3">
                    <span className="text-[10px] text-muted-foreground block">Paid Allocated</span>
                    <span className="text-base font-bold">₹{Number(stats.allocatedBudget || 0).toLocaleString()}</span>
                  </div>
                  <div className="rounded-xl border border-border p-3">
                    <span className="text-[10px] text-muted-foreground block">Remaining Cash Budget</span>
                    <span className="text-base font-bold text-emerald-600">
                      ₹{Number(stats.remainingBudget || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="rounded-xl border border-border p-3">
                    <span className="text-[10px] text-muted-foreground block">Barter Value Allocated</span>
                    <span className="text-base font-bold text-[#BC1224] dark:text-[#E89609]">
                      ₹{Number(stats.barterValueAllocated || 0).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* 8. COLLABORATION TRACKING */}
            {section === "tracking" && (
              <div className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6 space-y-4">
                <div>
                  <h2 className="font-display text-lg font-bold">Collaboration Tracking</h2>
                  <p className="text-xs text-muted-foreground">
                    Track accepted creator offers from Terms Finalised through Content Review, Revisions, Publication, and Completion.
                  </p>
                </div>

                {deals.filter((d) => d.offerStatus === "Offer Accepted").length === 0 ? (
                  <p className="text-xs text-muted-foreground py-8 text-center rounded-xl border border-dashed border-border">
                    No accepted offers yet. Creators appear here once they accept their individual offer.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {deals
                      .filter((d) => d.offerStatus === "Offer Accepted")
                      .map((deal) => (
                        <div key={deal.id} className="rounded-2xl border border-border/70 bg-background/60 p-4 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <p className="font-bold text-sm">{deal.creatorName}</p>
                              <p className="text-[11px] text-muted-foreground">
                                {deal.collaborationType === "Paid"
                                  ? `₹${deal.agreedAmount.toLocaleString()}`
                                  : `Barter: ${deal.barterProductName}`}
                              </p>
                            </div>
                            <Badge className="text-[10px] bg-emerald-500/10 text-emerald-600 border border-emerald-500/30">
                              {deal.collaborationStage}
                            </Badge>
                          </div>

                          <div className="space-y-2">
                            {(deal.deliverablesList || []).map((deliv) => (
                              <div key={deliv.id} className="rounded-xl border border-border bg-card p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                                <div>
                                  <p className="font-semibold">{deliv.label}</p>
                                  <p className="text-[11px] text-muted-foreground">Status: {deliv.status}</p>
                                  {deliv.feedback && (
                                    <p className="text-[11px] text-amber-600 mt-0.5">Feedback: {deliv.feedback}</p>
                                  )}
                                  {deliv.submissionUrl && (
                                    <a
                                      href={deliv.submissionUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1 text-[11px] text-[#BC1224] dark:text-[#E89609] hover:underline mt-1 mr-3"
                                    >
                                      <ExternalLink className="h-3 w-3" /> Submitted Content
                                    </a>
                                  )}
                                  {deliv.publicationUrl && (
                                    <a
                                      href={deliv.publicationUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1 text-[11px] text-emerald-600 hover:underline mt-1"
                                    >
                                      <ExternalLink className="h-3 w-3" /> Published Post
                                    </a>
                                  )}
                                </div>

                                <div className="flex flex-wrap gap-1.5">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleDeliverableAction(deal.id, deliv.id, "approve")}
                                    className="h-7 text-[11px] rounded-full text-emerald-600 border-emerald-500/30 cursor-pointer"
                                  >
                                    Approve
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                      setRevisionModal({ dealId: deal.id, deliverableId: deliv.id, label: deliv.label });
                                      setRevisionFeedback("");
                                    }}
                                    className="h-7 text-[11px] rounded-full text-amber-600 border-amber-500/30 cursor-pointer"
                                  >
                                    Request Revision
                                  </Button>
                                  <Button
                                    size="sm"
                                    onClick={() => handleDeliverableAction(deal.id, deliv.id, "complete")}
                                    className="h-7 text-[11px] rounded-full bg-[#BC1224] text-white cursor-pointer"
                                  >
                                    Complete
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}

            {/* 9. CAMPAIGN REPORTS */}
            {section === "reports" && (
              <div className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-bold">Historical Campaign Report</h2>
                    <p className="text-xs text-muted-foreground">
                      Retained permanent record of all applicants, social snapshots, allocations, and outcomes.
                    </p>
                  </div>
                  <Button onClick={handleExportCsv} className="rounded-full bg-[#BC1224] text-white text-xs h-9 px-4 cursor-pointer">
                    <Download className="h-3.5 w-3.5 mr-1.5" /> Download CSV / Excel
                  </Button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div className="rounded-xl border border-border p-3">
                    <span className="text-muted-foreground block text-[10px]">Total Applicants</span>
                    <span className="font-bold text-sm">{stats.totalApplicants}</span>
                  </div>
                  <div className="rounded-xl border border-border p-3">
                    <span className="text-muted-foreground block text-[10px]">Approved / Declined</span>
                    <span className="font-bold text-sm">{stats.approvedCreators} / {stats.declinedCreators}</span>
                  </div>
                  <div className="rounded-xl border border-border p-3">
                    <span className="text-muted-foreground block text-[10px]">Total Paid Expenditure</span>
                    <span className="font-bold text-sm">₹{Number(stats.allocatedBudget || 0).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )}

            {/* 10. ACTIVITY HISTORY */}
            {section === "history" && (
              <div className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6 space-y-4">
                <h2 className="font-display text-lg font-bold">Activity History</h2>
                {logs.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No activity logged yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {logs.map((l) => (
                      <div key={l.id} className="rounded-xl border border-border/60 bg-background/60 px-3.5 py-2.5 flex items-start justify-between gap-3 text-xs">
                        <div>
                          <p className="font-semibold text-foreground">{l.description}</p>
                          <p className="text-[11px] text-muted-foreground">
                            By {l.actorName} ({l.actorRole})
                          </p>
                        </div>
                        <span className="text-[10px] text-muted-foreground shrink-0">
                          {new Date(l.createdAt).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* CREATOR PROFILE DRAWER MODAL */}
      <Dialog open={!!selectedProfileApp} onOpenChange={(o) => !o && setSelectedProfileApp(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[88vh] overflow-y-auto rounded-3xl">
          {selectedProfileApp && (() => {
            const s = selectedProfileApp.profileSnapshot || {};
            return (
              <>
                <DialogHeader>
                  <div className="flex items-center gap-3">
                    <img
                      src={s.avatarUrl || getGenderAvatar(s.fullName, "male", "creator")}
                      alt={s.fullName}
                      className="h-14 w-14 rounded-full object-cover border border-border"
                    />
                    <div>
                      <DialogTitle className="font-display text-lg font-bold">{s.fullName}</DialogTitle>
                      <DialogDescription className="text-xs">
                        {[s.handle, s.category, s.location, `Tier: ${s.tier || "Bronze"}`].filter(Boolean).join(" • ")}
                      </DialogDescription>
                    </div>
                  </div>
                </DialogHeader>

                <div className="space-y-4 text-xs mt-2">
                  <p className="text-foreground/85">{s.bio || "No bio provided."}</p>

                  <div className="space-y-2">
                    <h4 className="font-bold text-sm">Connected Social Platforms (Snapshot)</h4>
                    {(s.platforms || []).length === 0 ? (
                      <p className="text-muted-foreground">No social platforms connected.</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {s.platforms.map((pl) => (
                          <div key={pl.platform} className="rounded-xl border border-border p-3 space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-bold">{pl.platform}</span>
                              <Badge variant="outline" className="text-[10px]">
                                {pl.verified ? "Verified Connection" : "Self-Reported"}
                              </Badge>
                            </div>
                            <p className="text-muted-foreground">{pl.handle}</p>
                            <p>Followers: <strong>{pl.followers !== null ? Number(pl.followers).toLocaleString() : "Not provided"}</strong></p>
                            <p>Avg Likes: <strong>{pl.avgViews !== null ? Number(pl.avgViews).toLocaleString() : "Not provided"}</strong></p>
                            <p>Engagement: <strong>{pl.engagementRate !== null ? `${pl.engagementRate}%` : "Not provided"}</strong></p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 pt-2 border-t border-border/50">
                    <Label className="text-xs font-bold">Brand Internal Notes</Label>
                    <Textarea
                      value={internalNotesDraft}
                      onChange={(e) => setInternalNotesDraft(e.target.value)}
                      placeholder="Add private evaluation notes..."
                      className="text-xs"
                    />
                    <Button
                      size="sm"
                      onClick={() =>
                        handleUpdateApplication(
                          selectedProfileApp.id,
                          { internalNotes: internalNotesDraft },
                          "Internal notes saved"
                        )
                      }
                      className="rounded-full text-xs"
                    >
                      Save Notes
                    </Button>
                  </div>
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setSelectedProfileApp(null)} className="rounded-full text-xs">
                    ← Back to Campaign Database
                  </Button>
                </DialogFooter>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* DECLINE REASON MODAL */}
      <Dialog open={!!declineTargetApp} onOpenChange={(o) => !o && setDeclineTargetApp(null)}>
        <DialogContent className="sm:max-w-md rounded-3xl">
          <DialogHeader>
            <DialogTitle>Decline Application</DialogTitle>
            <DialogDescription className="text-xs">
              Record a reason for historical reference. The creator remains in your campaign database.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={declineReason}
            onChange={(e) => setDeclineReason(e.target.value)}
            placeholder="Reason for declining (e.g. niche mismatch, budget constraints)..."
            className="text-xs"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeclineTargetApp(null)} className="rounded-full text-xs">
              Cancel
            </Button>
            <Button
              onClick={async () => {
                await handleUpdateApplication(
                  declineTargetApp.id,
                  { status: "Declined", rejectionReason: declineReason },
                  "Application declined"
                );
                setDeclineTargetApp(null);
              }}
              className="rounded-full bg-red-600 hover:bg-red-700 text-white text-xs"
            >
              Confirm Decline
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* INDIVIDUAL DEAL ALLOCATION MODAL */}
      <Dialog open={!!dealTargetApp} onOpenChange={(o) => !o && setDealTargetApp(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[88vh] overflow-y-auto rounded-3xl">
          <DialogHeader>
            <DialogTitle>Allocate Deal — {dealTargetApp?.profileSnapshot?.fullName}</DialogTitle>
            <DialogDescription className="text-xs">
              Configure Paid or Barter terms, deliverables, and deadlines for this creator.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-2">
              {["Paid", "Barter"].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setDealForm((f) => ({ ...f, collaborationType: t }))}
                  className={cn(
                    "py-2.5 rounded-xl border font-bold cursor-pointer",
                    dealForm.collaborationType === t
                      ? "border-[#BC1224] bg-[#BC1224]/10 text-[#BC1224] dark:border-[#E89609] dark:text-[#E89609]"
                      : "border-border"
                  )}
                >
                  {t} Collaboration
                </button>
              ))}
            </div>

            {dealForm.collaborationType === "Paid" && (
              <div>
                <Label className="text-xs font-semibold">Agreed Payment Amount (₹)</Label>
                <Input
                  type="number"
                  min="0"
                  placeholder="e.g. 5000"
                  value={dealForm.agreedAmount}
                  onChange={(e) => setDealForm((f) => ({ ...f, agreedAmount: e.target.value }))}
                  className="mt-1 h-9 text-xs"
                />
              </div>
            )}

            {/* PRODUCT DETAILS (Available for BOTH Paid & Barter) */}
            <div className="rounded-2xl border border-border/70 bg-secondary/15 p-3.5 space-y-3">
              <p className="text-xs font-bold text-foreground">
                Product / Service Details {dealForm.collaborationType === "Paid" ? "(Optional if sending product)" : ""}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Product / Service Name</Label>
                  <Input
                    placeholder="e.g. Winter Hoodie"
                    value={dealForm.barterProductName}
                    onChange={(e) => setDealForm((f) => ({ ...f, barterProductName: e.target.value }))}
                    className="mt-1 h-9 text-xs"
                  />
                </div>
                <div>
                  <Label className="text-xs">Product Value (₹)</Label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="e.g. 2500"
                    value={dealForm.barterProductValue}
                    onChange={(e) => setDealForm((f) => ({ ...f, barterProductValue: e.target.value }))}
                    className="mt-1 h-9 text-xs"
                  />
                </div>
                <div>
                  <Label className="text-xs">Quantity</Label>
                  <Input
                    type="number"
                    min="1"
                    value={dealForm.barterProductQuantity}
                    onChange={(e) => setDealForm((f) => ({ ...f, barterProductQuantity: Number(e.target.value) || 1 }))}
                    className="mt-1 h-9 text-xs"
                  />
                </div>
                <div>
                  <Label className="text-xs">Delivery Requirements</Label>
                  <Input
                    placeholder="e.g. Shipped to creator address"
                    value={dealForm.barterDeliveryRequirements}
                    onChange={(e) => setDealForm((f) => ({ ...f, barterDeliveryRequirements: e.target.value }))}
                    className="mt-1 h-9 text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label className="text-xs">Product Description</Label>
                  <Textarea
                    placeholder="Size, color, variant, or usage instructions..."
                    value={dealForm.barterProductDescription}
                    onChange={(e) => setDealForm((f) => ({ ...f, barterProductDescription: e.target.value }))}
                    className="mt-1 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { key: "reelsCount", label: "Reels" },
                { key: "postsCount", label: "Posts" },
                { key: "storiesCount", label: "Stories" },
                { key: "videosCount", label: "Videos" },
              ].map((d) => (
                <div key={d.key}>
                  <Label className="text-[11px]">{d.label}</Label>
                  <Input
                    type="number"
                    min="0"
                    value={dealForm[d.key]}
                    onChange={(e) => setDealForm((f) => ({ ...f, [d.key]: Number(e.target.value) || 0 }))}
                    className="mt-1 h-8 text-xs"
                  />
                </div>
              ))}
            </div>

            {/* WORK MODE & PAYMENT TIMING (LIKE DIRECT HIRING) */}
            <div className="rounded-2xl border border-border/70 bg-secondary/15 p-3.5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs font-semibold">Work Mode</Label>
                  <div className="grid grid-cols-2 gap-2 mt-1.5">
                    {[
                      { id: "remote", label: "Remote (Delivery)" },
                      { id: "onsite", label: "Onsite (Shoot)" },
                    ].map((wm) => (
                      <button
                        key={wm.id}
                        type="button"
                        onClick={() => setDealForm((f) => ({ ...f, workMode: wm.id }))}
                        className={cn(
                          "py-2 px-2.5 rounded-xl border text-[11px] font-semibold cursor-pointer",
                          dealForm.workMode === wm.id
                            ? "border-[#BC1224] bg-[#BC1224]/10 text-[#BC1224] dark:border-[#E89609] dark:text-[#E89609]"
                            : "border-border bg-card"
                        )}
                      >
                        {wm.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <Label className="text-xs font-semibold">Payment Release Timing</Label>
                  <div className="grid grid-cols-2 gap-2 mt-1.5">
                    {[
                      { id: "after_delivery", label: "Payment After Delivery" },
                      { id: "after_shoot", label: "Payment After Shoot" },
                    ].map((pt) => (
                      <button
                        key={pt.id}
                        type="button"
                        onClick={() => setDealForm((f) => ({ ...f, paymentTiming: pt.id }))}
                        className={cn(
                          "py-2 px-2.5 rounded-xl border text-[11px] font-semibold cursor-pointer",
                          dealForm.paymentTiming === pt.id
                            ? "border-[#BC1224] bg-[#BC1224]/10 text-[#BC1224] dark:border-[#E89609] dark:text-[#E89609]"
                            : "border-border bg-card"
                        )}
                      >
                        {pt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {dealForm.workMode === "remote" ? (
                <div>
                  <Label className="text-xs">Days After Product Delivery</Label>
                  <Input
                    placeholder="e.g. 4 days after delivery"
                    value={dealForm.remoteDeliveryDays}
                    onChange={(e) => setDealForm((f) => ({ ...f, remoteDeliveryDays: e.target.value }))}
                    className="mt-1 h-9 text-xs"
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Onsite Location</Label>
                    <Input
                      placeholder="e.g. Mumbai Studio"
                      value={dealForm.onsiteLocation}
                      onChange={(e) => setDealForm((f) => ({ ...f, onsiteLocation: e.target.value }))}
                      className="mt-1 h-9 text-xs"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Onsite Date</Label>
                    <Input
                      type="date"
                      value={dealForm.onsiteDate}
                      onChange={(e) => setDealForm((f) => ({ ...f, onsiteDate: e.target.value }))}
                      className="mt-1 h-9 text-xs"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Onsite Time</Label>
                    <Input
                      type="time"
                      value={dealForm.onsiteTime}
                      onChange={(e) => setDealForm((f) => ({ ...f, onsiteTime: e.target.value }))}
                      className="mt-1 h-9 text-xs"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Days After Shoot</Label>
                    <Input
                      placeholder="e.g. 3 days after shoot"
                      value={dealForm.onsitePostShootDays}
                      onChange={(e) => setDealForm((f) => ({ ...f, onsitePostShootDays: e.target.value }))}
                      className="mt-1 h-9 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label className="text-xs">Travelling Expense</Label>
                    <Input
                      placeholder="e.g. Reimbursed up to ₹1,500"
                      value={dealForm.travelExpense}
                      onChange={(e) => setDealForm((f) => ({ ...f, travelExpense: e.target.value }))}
                      className="mt-1 h-9 text-xs"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <Label className="text-xs">Content Submission Deadline (Optional)</Label>
                  <Input
                    type="date"
                    value={dealForm.submissionDeadline}
                    onChange={(e) => setDealForm((f) => ({ ...f, submissionDeadline: e.target.value }))}
                    className="mt-1 h-9 text-xs"
                  />
                </div>
                <div>
                  <Label className="text-xs">Publication Deadline (Optional)</Label>
                  <Input
                    type="date"
                    value={dealForm.publicationDeadline}
                    onChange={(e) => setDealForm((f) => ({ ...f, publicationDeadline: e.target.value }))}
                    className="mt-1 h-9 text-xs"
                  />
                </div>
              </div>
            </div>

            <div>
              <Label className="text-xs">Usage Rights / Exclusivity / Instructions</Label>
              <Textarea
                value={dealForm.additionalInstructions}
                onChange={(e) => setDealForm((f) => ({ ...f, additionalInstructions: e.target.value }))}
                placeholder="Additional guidelines, usage rights, exclusivity terms..."
                className="mt-1 text-xs"
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" disabled={savingDeal} onClick={() => handleSaveDeal(false)} className="rounded-full text-xs">
              Save Draft
            </Button>
            <Button
              disabled={savingDeal}
              onClick={() => handleSaveDeal(true)}
              className="rounded-full bg-[#BC1224] hover:bg-[#9E0F1E] text-white text-xs"
            >
              <Send className="h-3.5 w-3.5 mr-1" /> Send Offer to Creator
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* REVISION REQUEST MODAL */}
      <Dialog open={!!revisionModal} onOpenChange={(o) => !o && setRevisionModal(null)}>
        <DialogContent className="sm:max-w-md rounded-3xl">
          <DialogHeader>
            <DialogTitle>Request Revision — {revisionModal?.label}</DialogTitle>
          </DialogHeader>
          <Textarea
            value={revisionFeedback}
            onChange={(e) => setRevisionFeedback(e.target.value)}
            placeholder="Describe the changes needed..."
            className="text-xs"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRevisionModal(null)} className="rounded-full text-xs">
              Cancel
            </Button>
            <Button
              onClick={async () => {
                await handleDeliverableAction(revisionModal.dealId, revisionModal.deliverableId, "request_revision", {
                  feedback: revisionFeedback,
                });
                setRevisionModal(null);
              }}
              className="rounded-full bg-amber-600 text-white text-xs"
            >
              Send Revision Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
