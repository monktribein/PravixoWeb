export function buildSocialUrl(platform, rawHandle) {
  const val = String(rawHandle || "").trim();
  if (!val) return "";
  if (/^https?:\/\//i.test(val)) return val;
  if (/^(www\.)?(instagram\.com|facebook\.com|fb\.com|linkedin\.com|youtube\.com|youtu\.be|twitter\.com|x\.com|quora\.com)\//i.test(val)) {
    return `https://${val}`;
  }
  const clean = val.replace(/^@+/, "").replace(/^\/+/, "");
  if (!clean) return "";
  switch (platform) {
    case "instagram":
      return `https://www.instagram.com/${clean}`;
    case "facebook":
      return `https://www.facebook.com/${clean}`;
    case "linkedin":
      return `https://www.linkedin.com/in/${clean}`;
    case "youtube":
      return `https://www.youtube.com/@${clean}`;
    case "twitter":
      return `https://x.com/${clean}`;
    case "quora":
      return `https://www.quora.com/profile/${clean}`;
    default:
      return "";
  }
}

export function getActiveSocialLinks(source = {}) {
  const platforms = [
    { key: "instagram", label: "Instagram", handle: source.instagramHandle },
    { key: "facebook", label: "Facebook", handle: source.facebookHandle },
    { key: "linkedin", label: "LinkedIn", handle: source.linkedinHandle },
    { key: "youtube", label: "YouTube", handle: source.youtubeHandle },
    { key: "twitter", label: "X / Twitter", handle: source.twitterHandle },
    { key: "quora", label: "Quora", handle: source.quoraHandle },
  ];
  return platforms
    .map((p) => ({
      ...p,
      url: buildSocialUrl(p.key, p.handle),
    }))
    .filter((p) => Boolean(p.url));
}
