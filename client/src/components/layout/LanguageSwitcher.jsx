import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";

const INDIAN_LANGUAGES = [
  { code: "en", short: "EN", label: "English" },
  { code: "hi", short: "HI", label: "हिन्दी (Hindi)" },
  { code: "bn", short: "BN", label: "বাংলা (Bengali)" },
  { code: "te", short: "TE", label: "తెలుగు (Telugu)" },
  { code: "mr", short: "MR", label: "मराठी (Marathi)" },
  { code: "ta", short: "TA", label: "தமிழ் (Tamil)" },
  { code: "ur", short: "UR", label: "اردو (Urdu)" },
  { code: "gu", short: "GU", label: "ગુજરાતી (Gujarati)" },
  { code: "kn", short: "KN", label: "ಕನ್ನಡ (Kannada)" },
  { code: "ml", short: "ML", label: "മലയാളം (Malayalam)" },
  { code: "or", short: "OR", label: "ଓଡ଼ିଆ (Odia)" },
  { code: "pa", short: "PA", label: "ਪੰਜਾਬੀ (Punjabi)" },
  { code: "as", short: "AS", label: "অসমীয়া (Assamese)" },
  { code: "mai", short: "MAI", label: "मैथिली (Maithili)" },
  { code: "ne", short: "NE", label: "नेपाली (Nepali)" },
  { code: "sd", short: "SD", label: "سنڌي (Sindhi)" },
  { code: "doi", short: "DOI", label: "डोगरी (Dogri)" },
  { code: "kok", short: "KOK", label: "कोंकणी (Konkani)" },
  { code: "sa", short: "SA", label: "संस्कृतम् (Sanskrit)" },
  { code: "mni-Mtei", short: "MNI", label: "ꯃꯩꯇꯩꯂꯣꯟ (Manipuri)" },
];

export default function LanguageSwitcher() {
  const [selectedLang, setSelectedLang] = useState(
    () => localStorage.getItem("pravixo_lang") || "en"
  );
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!document.getElementById("google-translate-script")) {
      window.googleTranslateElementInit = () => {
        if (window.google?.translate?.TranslateElement) {
          new window.google.translate.TranslateElement(
            {
              pageLanguage: "en",
              includedLanguages: INDIAN_LANGUAGES.map((l) => l.code).join(","),
              autoDisplay: false,
            },
            "google_translate_element"
          );
        }
      };

      const script = document.createElement("script");
      script.id = "google-translate-script";
      script.src =
        "//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (lang) => {
    setSelectedLang(lang);
    localStorage.setItem("pravixo_lang", lang);
    setOpen(false);

    const select = document.querySelector(".goog-te-combo");
    if (select) {
      select.value = lang;
      select.dispatchEvent(new Event("change"));
    } else if (lang === "en") {
      document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      window.location.reload();
    }
  };

  const current =
    INDIAN_LANGUAGES.find((l) => l.code === selectedLang) || INDIAN_LANGUAGES[0];

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      <div id="google_translate_element" className="hidden" />

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Select Language"
        title={`Language: ${current.label}`}
        className="flex h-8 w-8 lg:h-9 lg:w-9 items-center justify-center rounded-full border border-border bg-card transition-colors hover:bg-secondary cursor-pointer shrink-0"
      >
        <Globe className="h-4 w-4 text-foreground" />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 z-50 w-56 rounded-2xl border border-border/70 bg-popover/95 backdrop-blur-md p-1.5 shadow-xl">
          <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Select Language
          </div>
          <div className="max-h-64 overflow-y-auto space-y-0.5 pr-0.5">
            {INDIAN_LANGUAGES.map((lang) => {
              const active = lang.code === selectedLang;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => handleSelect(lang.code)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs transition-colors cursor-pointer text-left ${
                    active
                      ? "bg-primary/10 text-primary font-semibold"
                      : "text-foreground hover:bg-secondary/70"
                  }`}
                >
                  <span className="truncate">{lang.label}</span>
                  {active && <Check className="h-3.5 w-3.5 text-primary shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
