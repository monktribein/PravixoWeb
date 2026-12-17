import { useEffect, useState } from "react";
import { Home, Briefcase, MapPin, Navigation, LocateFixed, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { toast } from "sonner";

export function SwiggyAddressPicker({
  value = "",
  onChange,
  onSaveAddress,
  defaultName = "",
  defaultPhone = "",
  label = "Full Proper Address",
}) {
  const [open, setOpen] = useState(false);
  const [addressTag, setAddressTag] = useState("Home");
  const [houseNo, setHouseNo] = useState("");
  const [floor, setFloor] = useState("");
  const [area, setArea] = useState("");
  const [areaSuggestions, setAreaSuggestions] = useState([]);
  const [gpsCoords, setGpsCoords] = useState(null);
  const [searchingArea, setSearchingArea] = useState(false);
  const [locating, setLocating] = useState(false);
  const [useAccountDetails, setUseAccountDetails] = useState(true);
  const [receiverName, setReceiverName] = useState(defaultName);
  const [receiverPhone, setReceiverPhone] = useState(defaultPhone);
  const [customLabel, setCustomLabel] = useState("");
  const [instructions, setInstructions] = useState("");
  const [savingAddr, setSavingAddr] = useState(false);

  useEffect(() => {
    if (open) {
      if (!area && value) {
        setArea(value);
      }
      if (useAccountDetails) {
        setReceiverName(defaultName);
        setReceiverPhone(defaultPhone);
      }
    }
  }, [open, defaultName, defaultPhone, useAccountDetails]);

  useEffect(() => {
    if (!open || !area || area.trim().length < 3) {
      setAreaSuggestions([]);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      setSearchingArea(true);
      try {
        // Primary: Photon (fast OpenStreetMap-based geocoder, CORS-friendly, biased to GPS if available)
        const biasParams = gpsCoords ? `&lat=${gpsCoords.lat}&lon=${gpsCoords.lon}` : "";
        const res = await fetch(
          `https://photon.komoot.io/api/?q=${encodeURIComponent(area.trim())}&limit=5${biasParams}`
        );
        const data = await res.json();
        if (!cancelled && Array.isArray(data?.features) && data.features.length > 0) {
          const mapped = data.features.map((f, i) => {
            const p = f.properties || {};
            const display = [p.name, p.street, p.district, p.city || p.town || p.county, p.state, p.postcode, p.country]
              .filter(Boolean)
              .filter((v, idx, arr) => arr.indexOf(v) === idx)
              .join(", ");
            return { place_id: p.osm_id || i, display_name: display };
          }).filter((x) => x.display_name);
          setAreaSuggestions(mapped);
          setSearchingArea(false);
          return;
        }
      } catch {
        // fallback below
      }

      try {
        // Fallback: Nominatim
        const res2 = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
            area.trim()
          )}&countrycodes=in&limit=5`
        );
        const data2 = await res2.json();
        if (!cancelled && Array.isArray(data2)) {
          setAreaSuggestions(data2);
        }
      } catch {
        if (!cancelled) setAreaSuggestions([]);
      } finally {
        if (!cancelled) setSearchingArea(false);
      }
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [area, open]);

  const resolveCoordsToAddress = async (latitude, longitude) => {
    setGpsCoords({ lat: latitude, lon: longitude });
    try {
      const bdcRes = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
      );
      const bdc = await bdcRes.json();
      const bdcParts = [
        bdc?.locality,
        bdc?.city !== bdc?.locality ? bdc?.city : "",
        bdc?.principalSubdivision,
        bdc?.postcode,
        bdc?.countryName,
      ].filter(Boolean);

      let streetDisplay = "";
      try {
        const nomRes = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
        );
        const nom = await nomRes.json();
        const addr = nom?.address || {};
        const buildingPart = [
          addr.house_number,
          addr.building || addr.commercial || addr.retail || addr.industrial || addr.residential,
        ]
          .filter(Boolean)
          .join(", ");
        if (buildingPart && !houseNo.trim()) {
          setHouseNo(buildingPart);
        }
        const cleanParts = [
          buildingPart,
          addr.road || addr.pedestrian,
          addr.neighbourhood || addr.suburb || addr.quarter,
          addr.city || addr.town || addr.village || addr.county,
          addr.state,
          addr.postcode,
          addr.country,
        ]
          .filter(Boolean)
          .filter((v, idx, arr) => arr.indexOf(v) === idx);
        if (cleanParts.length >= 2) {
          streetDisplay = cleanParts.join(", ");
        } else if (nom?.display_name) {
          streetDisplay = nom.display_name;
        }
      } catch {
        // ignore Nominatim rate-limit
      }

      const finalArea = streetDisplay || bdcParts.join(", ");
      if (finalArea) {
        setArea(finalArea);
        setAreaSuggestions([]);
        toast.success("Location detected!");
      } else {
        toast.error("Could not resolve street address from GPS.");
      }
    } catch {
      toast.error("Failed to fetch location details.");
    } finally {
      setLocating(false);
    }
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported in this browser.");
      return;
    }
    setLocating(true);
    // Try high-accuracy GPS first (6s), fallback to Wi-Fi/network location
    navigator.geolocation.getCurrentPosition(
      (pos) => resolveCoordsToAddress(pos.coords.latitude, pos.coords.longitude),
      () => {
        navigator.geolocation.getCurrentPosition(
          (pos) => resolveCoordsToAddress(pos.coords.latitude, pos.coords.longitude),
          (geoErr) => {
            setLocating(false);
            if (geoErr?.code === 1) {
              toast.error("Location permission denied. Please allow location access in browser settings.");
            } else {
              toast.error("Could not detect GPS location. Please type your area manually.");
            }
          },
          { enableHighAccuracy: false, timeout: 12000, maximumAge: 60000 }
        );
      },
      { enableHighAccuracy: true, timeout: 6000, maximumAge: 30000 }
    );
  };

  const handleSave = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!houseNo.trim() || !area.trim()) {
      toast.error("Please enter House/Flat number and Area.");
      return;
    }
    const tagLabel =
      addressTag === "Other" && customLabel.trim()
        ? customLabel.trim()
        : addressTag;

    const parts = [
      houseNo.trim(),
      floor.trim() ? `Floor ${floor.trim()}` : "",
      area.trim(),
    ].filter(Boolean);

    let formatted = `[${tagLabel}] ${parts.join(", ")}`;
    if (instructions.trim()) {
      formatted += ` (Instructions: ${instructions.trim()})`;
    }
    onChange?.(formatted);
    if (onSaveAddress) {
      try {
        setSavingAddr(true);
        await onSaveAddress(formatted);
        toast.success("Address saved successfully!");
      } catch (err) {
        toast.error(err?.response?.data?.message || "Address updated locally; click Save Basic Details to store.");
      } finally {
        setSavingAddr(false);
      }
    } else {
      toast.success("Address updated! Click Save Basic Details to store.");
    }
    setOpen(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-foreground">{label}</span>
      </div>

      <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-input bg-background px-3 py-2">
        <MapPin className="h-4 w-4 text-primary shrink-0" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder="House/Flat, Floor, Area, City, Pincode..."
          className="flex-1 bg-transparent text-xs text-foreground outline-none truncate"
        />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="shrink-0 rounded-lg bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary hover:bg-primary/20 transition-colors cursor-pointer"
        >
          {value ? "Change" : "Add Address"}
        </button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="sm:max-w-[460px] max-h-[88vh] flex flex-col overflow-hidden rounded-3xl p-0"
          onClick={(e) => e.stopPropagation()}
        >
          <DialogHeader className="px-5 pt-5 pb-2 shrink-0">
            <DialogTitle className="font-display text-lg font-bold">
              Location Details
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Add your complete address for product deliveries, barter shipments &amp; onsite shoots.
            </DialogDescription>
          </DialogHeader>

          <div
            className="flex-1 overflow-y-auto overscroll-contain px-5 py-2 space-y-3"
            onWheel={(e) => e.stopPropagation()}
          >
            {/* Address Type Pills: Home / Office / Other */}
            <div className="grid grid-cols-3 gap-2 rounded-2xl bg-secondary/40 p-1.5 border border-border/60">
              {[
                { id: "Home", icon: Home, label: "Home" },
                { id: "Office", icon: Briefcase, label: "Office" },
                { id: "Other", icon: Navigation, label: "Other" },
              ].map((t) => {
                const Icon = t.icon;
                const active = addressTag === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setAddressTag(t.id)}
                    className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? "gradient-sunset text-white shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* House / Flat, Floor, Area */}
            <div className="space-y-2.5 rounded-2xl border border-border/70 bg-secondary/20 p-3.5">
              <div>
                <label className="text-[11px] font-semibold text-foreground block mb-1">
                  House / Flat / Building number *
                </label>
                <input
                  type="text"
                  value={houseNo}
                  onChange={(e) => setHouseNo(e.target.value)}
                  placeholder="e.g. Tower B, Flat 402"
                  className="h-9 w-full rounded-xl border border-input bg-background px-3 text-xs outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-foreground block mb-1">
                  Floor (optional)
                </label>
                <input
                  type="text"
                  value={floor}
                  onChange={(e) => setFloor(e.target.value)}
                  placeholder="e.g. 4th Floor"
                  className="h-9 w-full rounded-xl border border-input bg-background px-3 text-xs outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-semibold text-foreground">
                    Area / Street / City *
                  </label>
                  <button
                    type="button"
                    onClick={handleUseCurrentLocation}
                    disabled={locating}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                  >
                    <LocateFixed className="h-3 w-3" />
                    {locating ? "Detecting..." : "Use Current GPS"}
                  </button>
                </div>
                <div className="relative">
                  <textarea
                    rows={2}
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="Search area, sector, landmark, city, pincode..."
                    className="w-full rounded-xl border border-input bg-background px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-primary resize-none"
                  />
                  {searchingArea && (
                    <span className="text-[10px] text-muted-foreground mt-0.5 block">
                      Searching locations...
                    </span>
                  )}
                  {areaSuggestions.length > 0 && (
                    <div className="absolute left-0 right-0 top-full mt-1 z-50 rounded-xl border border-border bg-popover shadow-lg max-h-44 overflow-y-auto p-1">
                      {areaSuggestions.map((place) => (
                        <button
                          key={place.place_id}
                          type="button"
                          onClick={() => {
                            setArea(place.display_name);
                            setAreaSuggestions([]);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] text-foreground hover:bg-secondary transition-colors cursor-pointer truncate"
                          title={place.display_name}
                        >
                          {place.display_name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Receiver Details */}
            <div className="space-y-2.5 rounded-2xl border border-border/70 bg-secondary/20 p-3.5">
              <span className="text-xs font-bold text-foreground block">
                Receiver Details
              </span>
              <label className="flex items-start gap-2.5 cursor-pointer text-xs">
                <span
                  onClick={() => setUseAccountDetails((v) => !v)}
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                    useAccountDetails
                      ? "bg-emerald-600 border-emerald-600 text-white"
                      : "border-input bg-background"
                  }`}
                >
                  {useAccountDetails && <Check className="h-3 w-3" />}
                </span>
                <div>
                  <span className="font-semibold text-foreground block">
                    Use my account details
                  </span>
                  {(defaultName || defaultPhone) && (
                    <span className="text-[11px] text-muted-foreground">
                      {[defaultName, defaultPhone].filter(Boolean).join(", ")}
                    </span>
                  )}
                </div>
              </label>

              {!useAccountDetails && (
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={receiverName}
                    onChange={(e) => setReceiverName(e.target.value)}
                    placeholder="Receiver Name"
                    className="h-8 rounded-lg border border-input bg-background px-2.5 text-xs outline-none focus:ring-1 focus:ring-primary"
                  />
                  <input
                    type="text"
                    value={receiverPhone}
                    onChange={(e) => setReceiverPhone(e.target.value)}
                    placeholder="Phone Number"
                    className="h-8 rounded-lg border border-input bg-background px-2.5 text-xs outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              )}

              {addressTag === "Other" && (
                <input
                  type="text"
                  value={customLabel}
                  onChange={(e) => setCustomLabel(e.target.value)}
                  placeholder="Save address as * (e.g. Studio, Warehouse)"
                  className="h-9 w-full rounded-xl border border-input bg-background px-3 text-xs outline-none focus:ring-1 focus:ring-primary"
                />
              )}
            </div>

            {/* Instructions to reach */}
            <div>
              <label className="text-[11px] font-semibold text-foreground block mb-1">
                Instructions to reach location (optional)
              </label>
              <input
                type="text"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="e.g. Near Gate 2, call on arrival"
                className="h-9 w-full rounded-xl border border-input bg-background px-3 text-xs outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          <div className="px-5 py-3.5 border-t border-border/50 bg-card shrink-0">
            <Button
              type="button"
              disabled={savingAddr}
              onClick={handleSave}
              className="w-full h-10 rounded-full gradient-sunset text-white font-semibold border-0"
            >
              {savingAddr ? "Saving Address..." : "Save Address"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
