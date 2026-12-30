import { Link, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../components/auth/AuthProvider";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import {
  Users,
  Search,
  Check,
  X,
  MessageSquare,
  Clock,
  Trash2,
  ShieldCheck,
  ChevronLeft,
} from "lucide-react";
import { toast } from "sonner";
import api from "../lib/api";
import { getGenderAvatar } from "../utils/avatar";

const resolveImageUrl = (url) => {
  if (!url || url === "undefined" || url === "null") return null;
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("blob:") || url.startsWith("data:")) return url;
  if (url.startsWith("/avatars/") || url.startsWith("/icons/") || url.startsWith("/assets/") || url.startsWith("/favicon")) return url;
  let apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";
  if (apiUrl.endsWith("/api")) apiUrl = apiUrl.slice(0, -4);
  if (apiUrl.endsWith("/")) apiUrl = apiUrl.slice(0, -1);
  const cleanPath = url.startsWith("/") ? url : `/${url}`;
  return `${apiUrl}${cleanPath}`;
};

export default function Connections() {
  const navigate = useNavigate();

  const { profile, user, loading } = useAuth();

  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const [connections, setConnections] = useState([]);
  const [connectionsLoading, setConnectionsLoading] = useState(true);

  const [actionLoading, setActionLoading] = useState(null);
  const [expandedPitches, setExpandedPitches] = useState({});
  const [selectedConnectionDetails, setSelectedConnectionDetails] = useState(null);
  const [detailsTermsAccepted, setDetailsTermsAccepted] = useState(false);

  useEffect(() => {
    if (!selectedConnectionDetails) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [selectedConnectionDetails]);

  // --------------------------------------------------
  // PAGE TITLE
  // --------------------------------------------------

  useEffect(() => {
    document.title = "Connections — Pravixo";
  }, []);

  // --------------------------------------------------
  // AUTH CHECK
  // --------------------------------------------------

  useEffect(() => {
    if (!loading && !user) {
      navigate("/login", { replace: true });
    }
  }, [user, loading, navigate]);

  // --------------------------------------------------
  // FETCH ALL CONNECTIONS
  // --------------------------------------------------

  const fetchConnections = async () => {
    if (!profile?._id || !profile?.role) return;

    try {
      setConnectionsLoading(true);
      const res = await api.get(
        `/connections/all?profileId=${profile._id}&role=${profile.role}`
      );
      setConnections(res.data?.data || []);
    } catch (error) {
      console.error("Fetch connections error:", error);
      toast.error(error?.response?.data?.message || "Failed to load connections.");
      setConnections([]);
    } finally {
      setConnectionsLoading(false);
    }
  };

  // --------------------------------------------------
  // LOAD CONNECTIONS
  // --------------------------------------------------

  useEffect(() => {
    if (!loading && user && profile) {
      fetchConnections();
      if (profile.role === "creator" && profile._id) {
        api.patch(`/connections/creator/${profile._id}/seen`).catch(() => {});
      }
    }
  }, [loading, user, profile]);

  // --------------------------------------------------
  // ACCEPT CONNECTION
  // --------------------------------------------------

  const openCollaborationPayment = async (connectionId) => {
    try {
      const res = await api.post(`/api/payments/collaboration/${connectionId}/order`);
      const orderData = res.data?.data || res.data;
      if (!orderData || !orderData.orderId) {
        throw new Error("Failed to generate payment order.");
      }

      return new Promise((resolve, reject) => {
        const options = {
          key: orderData.key || import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_placeholder",
          amount: orderData.amount,
          currency: orderData.currency || "INR",
          name: "Pravixo Platform",
          description: `Escrow Payment for Collaboration`,
          order_id: orderData.orderId,
          handler: async (response) => {
            try {
              await api.post(`/api/payments/collaboration/${connectionId}/verify`, {
                gatewayOrderId: response.razorpay_order_id,
                gatewayPaymentId: response.razorpay_payment_id,
                gatewaySignature: response.razorpay_signature,
              });
              toast.success("Payment successful! Funds secured with Pravixo.");
              resolve(true);
            } catch (verifyErr) {
              console.error("Verification error:", verifyErr);
              toast.error(verifyErr?.response?.data?.message || "Payment verification failed.");
              reject(verifyErr);
            }
          },
          prefill: {
            name: profile?.fullName || "",
            email: profile?.email || "",
            contact: profile?.phone || "",
          },
          theme: {
            color: "#BC1224",
          },
          modal: {
            ondismiss: () => {
              toast.info("Payment window closed. You can pay anytime from the Chat header.");
              resolve(false);
            },
          },
        };

        if (!window.Razorpay) {
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => {
            const rzp = new window.Razorpay(options);
            rzp.open();
          };
          document.body.appendChild(script);
        } else {
          const rzp = new window.Razorpay(options);
          rzp.open();
        }
      });
    } catch (err) {
      console.error("Payment error:", err);
      toast.error(err?.response?.data?.message || err?.message || "Payment initiation failed.");
    }
  };

  const handleAccept = async (connectionId, partnerName) => {
    try {
      setActionLoading(connectionId);
      const res = await api.patch(`/connections/${connectionId}/accept`);
      const convId = res.data?.data?.conversationId || null;
      toast.success(`Approved connection with ${partnerName}!`);

      setConnections((prev) =>
        prev.map((connection) =>
          connection._id === connectionId
            ? { ...connection, status: "accepted", conversationId: convId || connection.conversationId }
            : connection
        )
      );

      if (convId) {
        navigate(`/messages?conversationId=${convId}`);
      } else {
        navigate("/messages");
      }
    } catch (error) {
      console.error("Accept connection error:", error);
      toast.error(error?.response?.data?.message || "Failed to accept connection request.");
    } finally {
      setActionLoading(null);
    }
  };

  // --------------------------------------------------
  // REJECT CONNECTION
  // --------------------------------------------------

  const handleReject = async (connectionId) => {
    try {
      setActionLoading(connectionId);
      await api.patch(`/connections/${connectionId}/reject`);
      toast.info("Connection request declined.");

      setConnections((prev) =>
        prev.map((connection) =>
          connection._id === connectionId
            ? { ...connection, status: "rejected" }
            : connection
        )
      );
    } catch (error) {
      console.error("Reject connection error:", error);
      toast.error(error?.response?.data?.message || "Failed to reject connection request.");
    } finally {
      setActionLoading(null);
    }
  };

  // --------------------------------------------------
  // DELETE CONNECTION REQUEST
  // --------------------------------------------------

  const handleDeleteConnection = async (connectionId) => {
    if (!window.confirm("Are you sure you want to delete this connection request?")) {
      return;
    }

    try {
      setActionLoading(connectionId);
      await api.delete(`/connections/${connectionId}`);
      toast.success("Connection request deleted.");

      setConnections((prev) => prev.filter((c) => c._id !== connectionId));
    } catch (error) {
      console.error("Delete connection error:", error);
      toast.error(error?.response?.data?.message || "Failed to delete connection request.");
    } finally {
      setActionLoading(null);
    }
  };

  // --------------------------------------------------
  // SEARCH + FILTER
  // --------------------------------------------------


  const filteredConnections = useMemo(() => {
    if (!connections) return [];

    const searchValue = search.trim().toLowerCase();

    return connections.filter((connection) => {
      const partner = connection.otherProfile;

      const name =
        partner?.fullName?.toLowerCase() || "";

      const category =
        partner?.category?.toLowerCase() || "";

      const location =
        partner?.location?.toLowerCase() || "";

      const matchesSearch =
        !searchValue ||
        name.includes(searchValue) ||
        category.includes(searchValue) ||
        location.includes(searchValue);

      const matchesStatus =
        activeTab === "all" ||
        connection.status === activeTab;

      return matchesSearch && matchesStatus;
    });
  }, [connections, search, activeTab]);

  // --------------------------------------------------
  // AUTH / LOADING
  // --------------------------------------------------

  if (loading || !profile) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  // --------------------------------------------------
  // ROLE TEXT
  // --------------------------------------------------

  const roleText =
    profile.role === "brand" ? "creators" : "brands";

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-3">
        <Link
          to={
            (profile?.role || user?.role) === "brand"
              ? "/dashboard/brand"
              : (profile?.role || user?.role) === "admin"
              ? "/dashboard/admin"
              : "/dashboard/creator"
          }
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className="h-4 w-4" /> Back to Dashboard
        </Link>
      </div>
      {/* HEADER */}

      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="flex items-center gap-3 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            <Users className="h-8 w-8 text-primary" />
            Connections
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage collaborations, review pitches, and unlock
            direct messaging with {roleText}.
          </p>
        </div>
      </div>

      {/* FILTERS + SEARCH */}

      <div className="mb-6 flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex max-w-max flex-wrap gap-1 rounded-full border border-border/50 bg-secondary/35 p-1">
          {["all", "pending", "accepted", "rejected"].map(
            (tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide capitalize transition-all ${
                  activeTab === tab
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab}
              </button>
            )
          )}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            placeholder={`Search ${roleText}...`}
            className="rounded-full border-border bg-card pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* CONNECTION LIST */}

      {connectionsLoading ? (
        <div className="py-12 text-center text-sm text-muted-foreground">
          Loading your connections...
        </div>
      ) : filteredConnections.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border/60 bg-card/50 px-4 py-16 text-center">
          <Users className="mb-3 h-10 w-10 text-muted-foreground/35" />

          <h3 className="font-display text-base font-semibold">
            No connections found
          </h3>

          <p className="mt-1 max-w-xs text-xs text-muted-foreground">
            {activeTab === "all"
              ? `You don't have any connection requests with ${roleText} yet.`
              : `No connections with status "${activeTab}" match your query.`}
          </p>

          {activeTab === "all" && (
            <Link to="/browse" className="mt-4">
              <Button
                size="sm"
                className="rounded-full border-0 gradient-sunset text-white shadow-glow"
              >
                Browse {roleText}
              </Button>
            </Link>
          )}
        </div>
      ) : (
        <div className="w-full">
          <div className="grid gap-4 md:grid-cols-2">
            {filteredConnections.map((connection) => {
              const partner = connection.otherProfile;

              if (!partner) return null;

              const isActionLoading =
                actionLoading === connection._id;

              const isPartnerVerified =
                partner.verificationStatus === "verified" ||
                partner.isVerified === true;

              return (
                <div
                  key={connection._id}
                  className="flex flex-col justify-between rounded-3xl border border-border bg-card p-5 shadow-sm transition-all hover:shadow-elevated min-w-0"
                >
                  {/* PROFILE */}

                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <img src={
                            resolveImageUrl(partner.avatarUrl) ||
                            getGenderAvatar(partner.fullName || "User", partner.gender, partner.role || "creator")
                          }
                          alt={partner.fullName || "User"}
                          className="h-12 w-12 flex-shrink-0 rounded-2xl border border-border/50 object-cover shadow-sm"
                         onError={(e) => { e.target.onerror = null; e.target.src = getGenderAvatar(partner.fullName || "User", partner.gender, partner.role || "creator"); }} />

                        <div className="min-w-0 flex-1">
                          <Link
                            to={`/influencer/${partner._id}`}
                            className="flex items-center gap-1 font-display text-sm font-bold hover:text-primary"
                          >
                            <span className="truncate">{partner.fullName}</span>
                            {isPartnerVerified && (
                              <ShieldCheck className="h-4 w-4 text-blue-500 shrink-0 inline-block fill-blue-500/15" title="Verified Profile" />
                            )}
                          </Link>

                          <p className="mt-0.5 text-xs text-muted-foreground line-clamp-1">
                            {partner.category || "General"} ·{" "}
                            {partner.location || "India"}
                          </p>
                        </div>
                      </div>

                      {/* STATUS & DELETE */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Badge
                          className={`rounded-full border-0 px-2 py-0.5 text-[9px] font-medium tracking-wide capitalize ${
                            connection.status === "accepted"
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400"
                              : connection.status === "rejected"
                              ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                              : "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400"
                          }`}
                        >
                          {connection.status}
                        </Badge>

                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={isActionLoading}
                          onClick={() => handleDeleteConnection(connection._id)}
                          className="h-7 w-7 p-0 rounded-full text-muted-foreground hover:text-red-600 hover:bg-red-500/10 transition"
                          title="Delete connection request"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>

                    {/* PITCH */}

                    <div className="mt-4 rounded-2xl border border-border/40 bg-secondary/40 p-3.5 text-xs italic leading-relaxed text-muted-foreground/95 break-words">
                      <p className="line-clamp-2">
                        "{connection.pitch || "No pitch provided."}"
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setDetailsTermsAccepted(false);
                          setSelectedConnectionDetails({ connection, partner });
                        }}
                        className="mt-1.5 not-italic text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                      >
                        View Details
                      </button>
                    </div>
                  </div>

                  {/* FOOTER */}

                  <div className="mt-5 flex flex-col justify-between gap-3 border-t border-border/50 pt-4 sm:flex-row sm:items-center">
                    <span className="text-[10px] text-muted-foreground">
                      Sent on{" "}
                      {connection.createdAt
                        ? new Date(
                            connection.createdAt
                          ).toLocaleDateString(undefined, {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })
                        : "Unknown date"}
                    </span>

                    <div className="flex gap-2 self-stretch sm:self-auto">
                      {/* PENDING: Receiver sees Accept/Decline, Sender sees Awaiting Response */}

                      {connection.status === "pending" &&
                        (connection.senderId
                          ? String(connection.senderId) !== String(profile._id || profile.id || "")
                          : profile.role === "creator") && (
                          <>
                            <Button
                              size="sm"
                              disabled={isActionLoading}
                              className="h-8 flex-1 rounded-full border-0 bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-700 sm:flex-none"
                              onClick={() =>
                                handleAccept(
                                  connection._id,
                                  partner.fullName
                                )
                              }
                            >
                              <Check className="mr-1.5 h-3.5 w-3.5" />

                              {isActionLoading
                                ? "Processing..."
                                : "Accept"}
                            </Button>

                            <Button
                              size="sm"
                              variant="outline"
                              disabled={isActionLoading}
                              className="h-8 flex-1 rounded-full border-border px-4 text-xs font-semibold hover:border-destructive/20 hover:bg-destructive/10 hover:text-destructive sm:flex-none"
                              onClick={() =>
                                handleReject(connection._id)
                              }
                            >
                              <X className="mr-1.5 h-3.5 w-3.5" />
                              Decline
                            </Button>
                          </>
                        )}

                      {/* ACCEPTED */}

                      {connection.status === "accepted" && (
                        <Button
                          size="sm"
                          className="h-8 w-full rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground hover:opacity-95 sm:w-auto"
                          onClick={() => {
                            if (connection.conversationId) {
                              navigate(`/messages?conversationId=${connection.conversationId}`);
                            } else if (partner?._id) {
                              navigate(`/messages?recipientId=${partner._id}`);
                            } else {
                              navigate("/messages");
                            }
                          }}
                        >
                          <MessageSquare className="mr-1.5 h-3.5 w-3.5" />
                          Chat
                        </Button>
                      )}

                      {/* SENDER PENDING */}

                      {connection.status === "pending" &&
                        (connection.senderId
                          ? String(connection.senderId) === String(profile._id || profile.id || "")
                          : profile.role === "brand") && (
                          <span className="flex items-center gap-1.5 py-1 text-xs font-medium text-amber">
                            <Clock className="h-3.5 w-3.5" />
                            Awaiting Response
                          </span>
                        )}

                      {/* REJECTED */}

                      {connection.status === "rejected" && (
                        <span className="py-1 text-xs font-medium text-destructive">
                          Declined
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Connection Details Modal */}
      {selectedConnectionDetails && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-black/50 backdrop-blur-xs p-4 flex items-start sm:items-center justify-center"
          onClick={() => setSelectedConnectionDetails(null)}
        >
          <div
            className="my-auto w-full max-w-[520px] max-h-[90vh] overflow-y-auto overscroll-contain rounded-3xl border border-border bg-card p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            onWheel={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <h3 className="font-display text-xl font-bold text-foreground">
                  Private Campaign with {selectedConnectionDetails.partner?.fullName || "Partner"}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Review campaign brief, deliverables, collaboration mode, budget, and Pravixo terms.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedConnectionDetails(null)}
                className="rounded-full p-1.5 text-muted-foreground hover:bg-secondary cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {(() => {
              const conn = selectedConnectionDetails.connection;
              const raw = String(conn?.pitch || "");
              const voiceUrl = raw.match(/Voice Note:\s*([^\n]+)/i)?.[1]?.trim();
              const deliv = raw.match(/Deliverables:\s*([^\n]+)/i)?.[1];
              const productsLine = raw.match(/Products to Share:\s*([^\n]+)/i)?.[1];
              const parsedProducts = productsLine
                ? productsLine.split(/,\s*(?=[^)]*(?:\(|$))/).map((entry) => {
                    const m = entry.match(/^([^(]+?)(?:\s*\(([^)]+)\))?$/);
                    const name = (m?.[1] || entry).trim();
                    const meta = m?.[2] || "";
                    const qtyMatch = meta.match(/Qty:\s*(\d+)/i);
                    const valMatch = meta.match(/₹([\d,]+)/i);
                    const returnRequired = /return after shoot/i.test(meta);
                    const cleanMeta = meta.replace(/\|\s*Return after shoot/i, "").trim();
                    const notesMatch = cleanMeta.match(/-\s*(.+)$/);
                    return {
                      name,
                      quantity: qtyMatch ? Number(qtyMatch[1]) : 1,
                      value: valMatch ? valMatch[1].replace(/,/g, "") : "",
                      notes: notesMatch ? notesMatch[1].trim() : "",
                      returnRequired,
                    };
                  }).filter((p) => p.name)
                : [];
              const mode = raw.match(/Work Mode:\s*([^\n]+)/i)?.[1];
              const remoteDelivery = raw.match(/(?:Days After Product Delivery|Estimated Delivery):\s*([^\n]+)/i)?.[1];
              const onsiteDateTime = raw.match(/Onsite Date & Time:\s*([^\n]+)/i)?.[1];
              const onsiteDelivery = raw.match(/Delivery After Shoot:\s*([^\n]+)/i)?.[1];
              const travel = raw.match(/Travelling Expense:\s*([^\n]+)/i)?.[1];
              const price = raw.match(/Offer Price:\s*([^\n]+)/i)?.[1];
              const deadline = raw.match(/Deadline:\s*([^\n]+)/i)?.[1];
              const brief = raw
                .split(/\n\nDeliverables:/i)[0]
                ?.replace(/\n?Voice Note:\s*[^\n]+/i, "")
                ?.trim();

              const isReceiverPending =
                conn?.status === "pending" &&
                (conn?.senderId
                  ? String(conn.senderId) !== String(profile?._id || profile?.id || "")
                  : profile?.role === "creator");

              const isOnsite = /onsite/i.test(mode || "");
              const isBarter = /barter/i.test(price || "");
              const onsiteLocation = mode?.match(/Onsite\s*\(([^)]+)\)/i)?.[1] || mode || "";

              return (
                <>
                  <div className="space-y-4">
                    {(!deliv && !price && !mode && !voiceUrl) ? (
                      <div className="rounded-xl border border-input bg-background p-3.5 text-xs leading-relaxed text-foreground whitespace-pre-line">
                        {raw || "No pitch provided."}
                      </div>
                    ) : (
                      <>
                        {/* Pitch / Campaign Brief */}
                        {(brief || voiceUrl) && (
                          <div className="space-y-1.5">
                            <span className="text-xs font-semibold text-foreground block">Your Pitch / Campaign Brief</span>
                            {brief && (
                              <div className="rounded-xl border border-input bg-background p-3 text-xs text-foreground leading-relaxed whitespace-pre-line">
                                {brief}
                              </div>
                            )}
                            {voiceUrl && (
                              <div className="rounded-xl border border-border/70 bg-secondary/20 p-2.5">
                                <span className="text-[11px] font-semibold text-muted-foreground block mb-1">Voice Brief</span>
                                <audio controls src={resolveImageUrl(voiceUrl)} className="w-full h-8 rounded-lg outline-none" />
                              </div>
                            )}
                          </div>
                        )}

                        {/* Social Platform & Deliverables */}
                        {deliv && (
                          <div className="space-y-1.5">
                            <span className="text-xs font-semibold text-foreground block">Social Platform & Deliverables</span>
                            <div className="flex flex-wrap gap-1.5">
                              {[
                                { label: "Instagram", active: /instagram|reels|post|story/i.test(deliv) },
                                { label: "Facebook", active: /facebook/i.test(deliv) },
                                { label: "YouTube", active: /youtube|shorts|video/i.test(deliv) },
                                { label: "Google Review", active: /google/i.test(deliv) },
                              ].map((plat) => (
                                <span
                                  key={plat.label}
                                  className={`px-3 py-1 rounded-full text-[11px] font-semibold border ${
                                    plat.active
                                      ? "gradient-sunset text-white border-transparent"
                                      : "border-border bg-card text-muted-foreground opacity-60"
                                  }`}
                                >
                                  {plat.label}
                                </span>
                              ))}
                            </div>
                            <div className="rounded-xl border border-border/70 bg-secondary/20 p-3">
                              <div className="flex flex-wrap gap-2">
                                {deliv.split(",").map((item, idx) => (
                                  <div
                                    key={idx}
                                    className="rounded-lg border border-input bg-background px-3 py-1.5 text-xs font-medium text-foreground"
                                  >
                                    {item.trim()}
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Products to Share */}
                        {parsedProducts.length > 0 && (
                          <div className="space-y-1.5">
                            <span className="text-xs font-semibold text-foreground block">
                              Products to Share ({parsedProducts.length})
                            </span>
                            <div className="rounded-xl border border-border/70 bg-secondary/20 p-3 space-y-2">
                              {parsedProducts.map((prod, idx) => (
                                <div
                                  key={idx}
                                  className="rounded-lg border border-input bg-background px-3 py-2 text-xs flex flex-wrap items-center justify-between gap-2"
                                >
                                  <div>
                                    <span className="font-bold text-foreground">{prod.name}</span>
                                    <span className="text-muted-foreground ml-2">
                                      Qty: {prod.quantity}
                                      {prod.value ? ` • ₹${Number(prod.value).toLocaleString()}` : ""}
                                      {prod.notes ? ` • ${prod.notes}` : ""}
                                    </span>
                                  </div>
                                  {prod.returnRequired && (
                                    <span className="rounded-full border border-[#BC1224]/30 dark:border-[#E89609]/30 bg-[#BC1224]/10 dark:bg-[#E89609]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#BC1224] dark:text-[#E89609]">
                                      Return After Shoot
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Collaboration Mode */}
                        {mode && (
                          <div className="space-y-1.5">
                            <span className="text-xs font-semibold text-foreground block">Collaboration Mode</span>
                            <div className="grid grid-cols-2 gap-2">
                              <div
                                className={`py-2 px-3 rounded-xl text-xs font-semibold border text-center ${
                                  !isOnsite
                                    ? "gradient-sunset text-white border-transparent"
                                    : "border-border bg-card text-muted-foreground opacity-60"
                                }`}
                              >
                                Remote (Creator&apos;s Choice)
                              </div>
                              <div
                                className={`py-2 px-3 rounded-xl text-xs font-semibold border text-center ${
                                  isOnsite
                                    ? "gradient-sunset text-white border-transparent"
                                    : "border-border bg-card text-muted-foreground opacity-60"
                                }`}
                              >
                                Onsite (Location Shoot)
                              </div>
                            </div>
                            {!isOnsite && remoteDelivery && (
                              <div className="rounded-xl border border-border/70 bg-secondary/20 p-3">
                                <span className="text-[11px] font-medium text-muted-foreground block mb-1">
                                  Days After Product Delivery (Deliverables)
                                </span>
                                <div className="rounded-lg border border-input bg-background px-3 py-2 text-xs font-medium text-foreground">
                                  {remoteDelivery}
                                </div>
                              </div>
                            )}
                            {isOnsite && (
                              <div className="rounded-xl border border-border/70 bg-secondary/20 p-3 space-y-2">
                                <div>
                                  <span className="text-[11px] font-medium text-muted-foreground block mb-1">Shoot Location / Map Address</span>
                                  <div className="rounded-lg border border-input bg-background px-3 py-2 text-xs text-foreground break-words [overflow-wrap:anywhere]">
                                    {onsiteLocation}
                                  </div>
                                </div>
                                {onsiteDateTime && (
                                  <div>
                                    <span className="text-[11px] font-medium text-muted-foreground block mb-1">Onsite Date & Time</span>
                                    <div className="rounded-lg border border-input bg-background px-3 py-2 text-xs font-medium text-foreground">
                                      {onsiteDateTime}
                                    </div>
                                  </div>
                                )}
                                {onsiteDelivery && (
                                  <div>
                                    <span className="text-[11px] font-medium text-muted-foreground block mb-1">Delivery Days After Shoot</span>
                                    <div className="rounded-lg border border-input bg-background px-3 py-2 text-xs font-medium text-foreground">
                                      {onsiteDelivery}
                                    </div>
                                  </div>
                                )}
                                {travel && (
                                  <div>
                                    <span className="text-[11px] font-medium text-muted-foreground block mb-1">Travelling Expense</span>
                                    <div className="rounded-lg border border-input bg-background px-3 py-2 text-xs font-medium text-foreground">
                                      {travel}
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Budget Type & Deadline */}
                        {(price || deadline) && (
                          <div className="space-y-2.5">
                            {price && (
                              <div>
                                <span className="text-xs font-semibold text-foreground block">Budget Type</span>
                                <div className="grid grid-cols-2 gap-2 mt-1.5">
                                  <div
                                    className={`py-2 px-3 rounded-xl text-xs font-semibold border text-center ${
                                      !isBarter
                                        ? "gradient-sunset text-white border-transparent"
                                        : "border-border bg-card text-muted-foreground opacity-60"
                                    }`}
                                  >
                                    Paid (₹)
                                  </div>
                                  <div
                                    className={`py-2 px-3 rounded-xl text-xs font-semibold border text-center ${
                                      isBarter
                                        ? "gradient-sunset text-white border-transparent"
                                        : "border-border bg-card text-muted-foreground opacity-60"
                                    }`}
                                  >
                                    Barter (+ ₹499 Fee)
                                  </div>
                                </div>
                              </div>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {price && (
                                <div>
                                  <span className="text-xs font-semibold text-foreground block mb-1">
                                    {isBarter ? "Barter Details" : "Price (₹)"}
                                  </span>
                                  <div className="h-9 flex items-center rounded-lg border border-input bg-background px-3 text-xs font-bold text-primary truncate">
                                    {price}
                                  </div>
                                </div>
                              )}
                              {deadline && (
                                <div>
                                  <span className="text-xs font-semibold text-foreground block mb-1">Deadline</span>
                                  <div className="h-9 flex items-center rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground">
                                    {deadline}
                                  </div>
                                </div>
                              )}
                            </div>

                            {profile?.role === "creator" && price && !isBarter && (() => {
                              const numMatch = price.match(/₹?([\d,]+)/);
                              const baseAmt = numMatch?.[1] ? Number(numMatch[1].replace(/,/g, "")) || 0 : 0;
                              const travelMatch = travel?.match(/₹?([\d,]+)/);
                              const travelAmt = travelMatch?.[1] ? Number(travelMatch[1].replace(/,/g, "")) || 0 : 0;
                              const totalOffer = baseAmt + travelAmt;
                              if (totalOffer <= 0) return null;
                              const fee20 = Math.round(totalOffer * 0.2);
                              const netAmt = totalOffer - fee20;
                              return (
                                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
                                    <span>Offer: <strong className="text-foreground">₹{totalOffer.toLocaleString("en-IN")}</strong></span>
                                    <span className="text-rose-600 dark:text-rose-400 font-semibold">- 20% Pravixo Fee (-₹{fee20.toLocaleString("en-IN")})</span>
                                  </div>
                                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                                    Net You Receive: ₹{netAmt.toLocaleString("en-IN")}
                                  </span>
                                </div>
                              );
                            })()}
                          </div>
                        )}
                      </>
                    )}

                    {/* Terms & Conditions */}
                    {isReceiverPending ? (
                      <label className="flex items-start gap-2 rounded-xl border border-primary/30 bg-primary/5 p-3 text-[11px] text-foreground cursor-pointer">
                        <input
                          type="checkbox"
                          checked={detailsTermsAccepted}
                          onChange={(e) => setDetailsTermsAccepted(e.target.checked)}
                          className="mt-0.5 accent-primary cursor-pointer"
                        />
                        <span>
                          <strong>Terms & Conditions:</strong> I agree to Pravixo Private Campaign Terms: Payment is secured in Escrow before work starts; deliverables remain preview-only until final approval, after which downloads unlock and creator payout is processed within 24 hours.
                        </span>
                      </label>
                    ) : (
                      <div className="flex items-start gap-2 rounded-xl border border-border/60 bg-secondary/20 p-3 text-[11px] text-muted-foreground">
                        <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <span>
                          <strong>Pravixo Terms & Conditions:</strong> Payment is secured in Escrow before work starts; deliverables remain preview-only until final approval, after which downloads unlock and creator payout is processed within 24 hours.
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-border/50 flex items-center justify-end gap-2">
                    {isReceiverPending ? (
                      <>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={actionLoading === conn._id}
                          onClick={() => {
                            handleReject(conn._id);
                            setSelectedConnectionDetails(null);
                          }}
                          className="rounded-full px-4 border-border hover:border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
                        >
                          <X className="mr-1 h-3.5 w-3.5" /> Decline
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          disabled={actionLoading === conn._id}
                          onClick={() => {
                            if (!detailsTermsAccepted) {
                              toast.error("Please accept Pravixo Terms & Conditions before approving.");
                              return;
                            }
                            handleAccept(conn._id, selectedConnectionDetails.partner?.fullName);
                            setSelectedConnectionDetails(null);
                          }}
                          className="rounded-full px-5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                        >
                          <Check className="mr-1 h-3.5 w-3.5" />
                          {actionLoading === conn._id ? "Approving..." : "Approve"}
                        </Button>
                      </>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => setSelectedConnectionDetails(null)}
                        className="rounded-full px-5"
                      >
                        Close
                      </Button>
                    )}
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}