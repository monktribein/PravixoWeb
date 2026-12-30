import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users, MapPin, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { Badge } from "@/components/ui/Badge";
import api from "@/lib/api";
import { resolveAvatarUrl, getGenderAvatar } from "@/utils/avatar";

export function FollowersModal({
  open,
  onOpenChange,
  profileId,
  mode = "followers",
  title,
}) {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !profileId) return;
    let active = true;
    const fetchList = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/follows/${mode}/${profileId}`);
        if (active) {
          setUsers(Array.isArray(res.data?.data) ? res.data.data : []);
        }
      } catch (err) {
        if (active) setUsers([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchList();
    return () => {
      active = false;
    };
  }, [open, profileId, mode]);

  const heading =
    title || (mode === "following" ? "Following" : "Pravixo Followers");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-3xl border border-border bg-card p-5 sm:p-6">
        <DialogHeader className="pb-2 border-b border-border/60">
          <DialogTitle className="flex items-center gap-2 font-display text-lg font-bold">
            <Users className="h-5 w-5 text-primary" />
            {heading}
            {!loading && (
              <span className="ml-1 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-foreground">
                {users.length}
              </span>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="max-h-[60vh] overflow-y-auto pr-1 mt-3 space-y-2">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-10 text-muted-foreground gap-2">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <p className="text-xs font-medium">Loading {heading.toLowerCase()}...</p>
            </div>
          ) : users.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center text-muted-foreground">
              <div className="h-12 w-12 rounded-full bg-secondary/70 flex items-center justify-center mb-3">
                <Users className="h-5 w-5" />
              </div>
              <p className="text-sm font-semibold text-foreground">
                {mode === "following" ? "Not following anyone yet" : "No followers yet"}
              </p>
              <p className="text-xs mt-1">
                {mode === "following"
                  ? "Profiles followed will appear here."
                  : "When users follow this profile, they will appear here."}
              </p>
            </div>
          ) : (
            users.map((u) => {
              const uid = u.id || u._id;
              const isBrandUser = u.role === "brand" || u.role === "customer";
              const avatar =
                resolveAvatarUrl(u.avatarUrl) ||
                getGenderAvatar(u.fullName || "User", u.gender, u.role || "creator");
              const profilePath = isBrandUser ? `/brand/${uid}` : `/influencer/${uid}`;

              return (
                <button
                  key={uid}
                  type="button"
                  onClick={() => {
                    onOpenChange(false);
                    navigate(profilePath);
                  }}
                  className="w-full flex items-center gap-3 rounded-2xl border border-border/60 bg-background/60 hover:bg-secondary/60 hover:border-primary/30 p-3 text-left transition-colors cursor-pointer"
                >
                  <img
                    src={avatar}
                    alt={u.fullName || "User"}
                    className="h-11 w-11 rounded-full object-cover border border-border shrink-0"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = getGenderAvatar(
                        u.fullName || "User",
                        u.gender,
                        u.role || "creator"
                      );
                    }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-bold text-foreground">
                        {u.fullName || "Pravixo User"}
                      </p>
                      <Badge
                        variant="secondary"
                        className="text-[10px] font-semibold px-1.5 py-0 shrink-0 capitalize"
                      >
                        {isBrandUser ? "Brand" : "Creator"}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5 truncate">
                      {u.handle && <span className="truncate">@{u.handle}</span>}
                      {u.location && (
                        <span className="inline-flex items-center gap-0.5 truncate">
                          <MapPin className="h-3 w-3 shrink-0" />
                          {u.location}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
export default FollowersModal;
