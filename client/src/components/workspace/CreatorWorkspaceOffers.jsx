import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Briefcase, Check, ExternalLink, Send, Sparkles, X } from "lucide-react";

import api from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function CreatorWorkspaceOffers() {
  const [data, setData] = useState({ offers: [], applications: [] });
  const [loading, setLoading] = useState(true);
  const [negotiateOffer, setNegotiateOffer] = useState(null);
  const [counterAmount, setCounterAmount] = useState("");
  const [counterNote, setCounterNote] = useState("");
  const [submitModal, setSubmitModal] = useState(null); // { dealId, deliverableId, label, mode: 'submit' | 'publish' }
  const [contentUrl, setContentUrl] = useState("");
  const [caption, setCaption] = useState("");

  const fetchOffers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/workspace/creator/my-offers");
      const payload = res?.data?.data || { offers: [], applications: [] };
      setData(payload);
    } catch {
      // Ignore if not loaded yet
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOffers();
  }, [fetchOffers]);

  const handleRespond = async (dealId, action, extra = {}) => {
    try {
      await api.post(`/workspace/creator/offers/${dealId}/respond`, {
        action,
        ...extra,
      });
      toast.success(
        action === "accept"
          ? "Offer accepted!"
          : action === "decline"
          ? "Offer declined"
          : "Negotiation note sent to brand"
      );
      fetchOffers();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to respond to offer");
    }
  };

  const handleSubmitDeliverable = async () => {
    if (!submitModal || !contentUrl.trim()) {
      toast.error("Please enter a valid content or publication URL");
      return;
    }
    try {
      await api.post(`/workspace/deals/${submitModal.dealId}/deliverables`, {
        deliverableId: submitModal.deliverableId,
        action: submitModal.mode,
        submissionUrl: submitModal.mode === "submit" ? contentUrl.trim() : undefined,
        publicationUrl: submitModal.mode === "publish" ? contentUrl.trim() : undefined,
        caption: caption.trim(),
      });
      toast.success(
        submitModal.mode === "publish" ? "Publication link recorded!" : "Deliverable submitted for review!"
      );
      setSubmitModal(null);
      setContentUrl("");
      setCaption("");
      fetchOffers();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to submit deliverable");
    }
  };

  if (loading) return null;
  const { offers = [], applications = [] } = data;
  if (offers.length === 0 && applications.length === 0) return null;

  return (
    <div className="card-3d rounded-3xl border border-[#BC1224]/25 dark:border-[#E89609]/25 bg-card p-6 sm:p-8 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-border/50">
        <div>
          <h2 className="font-outfit text-lg sm:text-xl font-bold flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-[#BC1224] dark:text-[#E89609]" />
            Campaign Offers &amp; Deliverables
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Review individual Paid/Barter offers from brands, track applications, and submit deliverables.
          </p>
        </div>
        <Badge variant="secondary" className="text-xs font-bold">
          {offers.length} Offer{offers.length === 1 ? "" : "s"}
        </Badge>
      </div>

      {offers.length > 0 && (
        <div className="space-y-4">
          {offers.map((offer) => (
            <div key={offer.id} className="rounded-2xl border border-border/70 bg-background/60 p-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-sm text-foreground">{offer.campaignTitle}</h3>
                    <Badge className="text-[10px] bg-[#BC1224]/10 text-[#BC1224] dark:bg-[#E89609]/15 dark:text-[#E89609]">
                      {offer.collaborationType}
                    </Badge>
                    <Badge variant="outline" className="text-[10px] font-bold">
                      {offer.offerStatus}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    From <strong>{offer.brandName}</strong> •{" "}
                    {offer.collaborationType === "Paid"
                      ? `Offer Amount: ₹${Number(offer.agreedAmount || 0).toLocaleString()}`
                      : `Barter: ${offer.barterProductName} (Qty ${offer.barterProductQuantity} • Value ₹${Number(
                          offer.barterProductValue || 0
                        ).toLocaleString()})`}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Deliverables: {offer.reelsCount} Reels, {offer.postsCount} Posts, {offer.storiesCount} Stories,{" "}
                    {offer.videosCount} Videos {offer.otherDeliverables ? `• ${offer.otherDeliverables}` : ""}
                  </p>
                  {offer.additionalInstructions && (
                    <p className="text-[11px] text-foreground/80 mt-1 bg-card rounded-xl p-2 border border-border/50">
                      {offer.additionalInstructions}
                    </p>
                  )}
                </div>

                {(offer.offerStatus === "Offer Sent" || offer.offerStatus === "Negotiating") && (
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <Button
                      size="sm"
                      onClick={() => handleRespond(offer.id, "accept")}
                      className="h-8 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5 mr-1" /> Accept Offer
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setNegotiateOffer(offer);
                        setCounterAmount(String(offer.agreedAmount || ""));
                        setCounterNote("");
                      }}
                      className="h-8 rounded-full text-xs cursor-pointer"
                    >
                      Negotiate
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleRespond(offer.id, "decline")}
                      className="h-8 rounded-full text-red-500 border-red-500/30 hover:bg-red-500/10 text-xs cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5 mr-1" /> Decline
                    </Button>
                  </div>
                )}
              </div>

              {/* Accepted Offer Deliverables */}
              {offer.offerStatus === "Offer Accepted" && (offer.deliverablesList || []).length > 0 && (
                <div className="space-y-2 pt-2 border-t border-border/40">
                  <p className="text-xs font-bold text-foreground">
                    Assigned Deliverables (Stage: {offer.collaborationStage})
                  </p>
                  <div className="space-y-2">
                    {offer.deliverablesList.map((d) => (
                      <div
                        key={d.id}
                        className="rounded-xl border border-border bg-card p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <p className="font-semibold">{d.label}</p>
                          <p className="text-[11px] text-muted-foreground">Status: {d.status}</p>
                          {d.feedback && (
                            <p className="text-[11px] text-amber-600 mt-0.5">Brand Feedback: {d.feedback}</p>
                          )}
                          {d.submissionUrl && (
                            <a
                              href={d.submissionUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] text-[#BC1224] dark:text-[#E89609] hover:underline mt-1 mr-3"
                            >
                              <ExternalLink className="h-3 w-3" /> Submitted Link
                            </a>
                          )}
                        </div>
                        <div className="flex gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSubmitModal({ dealId: offer.id, deliverableId: d.id, label: d.label, mode: "submit" });
                              setContentUrl(d.submissionUrl || "");
                              setCaption(d.caption || "");
                            }}
                            className="h-7 text-[11px] rounded-full cursor-pointer"
                          >
                            Submit Work
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => {
                              setSubmitModal({ dealId: offer.id, deliverableId: d.id, label: d.label, mode: "publish" });
                              setContentUrl(d.publicationUrl || "");
                              setCaption("");
                            }}
                            className="h-7 text-[11px] rounded-full bg-[#BC1224] text-white cursor-pointer"
                          >
                            Add Live Link
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {applications.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-border/40">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            My Campaign Applications ({applications.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {applications.map((a) => (
              <div key={a.id} className="rounded-xl border border-border/60 bg-background/50 p-3 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <p className="font-bold truncate">{a.campaignTitle}</p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {a.brandName} • {a.campaignCategory}
                  </p>
                  {a.rejectionReason && (
                    <p className="text-[10px] text-red-500 mt-0.5 truncate">Note: {a.rejectionReason}</p>
                  )}
                </div>
                <Badge variant="outline" className="text-[10px] font-bold shrink-0">
                  {a.status}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Negotiate Dialog */}
      <Dialog open={!!negotiateOffer} onOpenChange={(o) => !o && setNegotiateOffer(null)}>
        <DialogContent className="sm:max-w-md rounded-3xl">
          <DialogHeader>
            <DialogTitle>Negotiate Offer — {negotiateOffer?.campaignTitle}</DialogTitle>
            <DialogDescription className="text-xs">
              Propose an updated rate or share terms with {negotiateOffer?.brandName}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-xs">
            {negotiateOffer?.collaborationType === "Paid" && (
              <Input
                type="number"
                placeholder="Proposed Amount (₹)"
                value={counterAmount}
                onChange={(e) => setCounterAmount(e.target.value)}
              />
            )}
            <Textarea
              placeholder="Write your negotiation note..."
              value={counterNote}
              onChange={(e) => setCounterNote(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNegotiateOffer(null)} className="rounded-full text-xs">
              Cancel
            </Button>
            <Button
              onClick={async () => {
                await handleRespond(negotiateOffer.id, "negotiate", {
                  counterAmount: counterAmount ? Number(counterAmount) : undefined,
                  note: counterNote,
                });
                setNegotiateOffer(null);
              }}
              className="rounded-full bg-[#BC1224] text-white text-xs"
            >
              <Send className="h-3.5 w-3.5 mr-1" /> Send Proposal
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Submit Deliverable / Live Link Dialog */}
      <Dialog open={!!submitModal} onOpenChange={(o) => !o && setSubmitModal(null)}>
        <DialogContent className="sm:max-w-md rounded-3xl">
          <DialogHeader>
            <DialogTitle>
              {submitModal?.mode === "publish" ? "Record Publication Link" : "Submit Deliverable"} —{" "}
              {submitModal?.label}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-xs">
            <Input
              placeholder={submitModal?.mode === "publish" ? "https://instagram.com/reel/..." : "Google Drive / Preview URL"}
              value={contentUrl}
              onChange={(e) => setContentUrl(e.target.value)}
            />
            {submitModal?.mode === "submit" && (
              <Textarea
                placeholder="Optional caption or notes for brand review..."
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
              />
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSubmitModal(null)} className="rounded-full text-xs">
              Cancel
            </Button>
            <Button onClick={handleSubmitDeliverable} className="rounded-full bg-[#BC1224] text-white text-xs">
              <Sparkles className="h-3.5 w-3.5 mr-1" /> Submit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
