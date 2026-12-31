import type { MetadataRoute } from "next";

const BASE = "https://reosone.cloud";

// Pages publiques marketing (le dashboard applicatif est exclu : contenu privé/noindex).
const PUBLIC_PATHS = [
  "",
  "/fr",
  "/fr/pricing",
  "/fr/about",
  "/fr/services",
  "/fr/contact",
  "/en",
  "/en/pricing",
  "/en/about",
  "/en/services",
  "/en/contact",
  "/legal/terms",
  "/legal/privacy",
  "/security",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return PUBLIC_PATHS.map((path) => ({
    url: `${BASE}${path}`,
    lastModified: now,
    changeFrequency: path === "" || path === "/fr" ? "weekly" : "monthly",
    priority: path === "" || path === "/fr" ? 1 : path.includes("pricing") ? 0.9 : 0.7,
    alternates: {
      languages: {
        "fr-FR": `${BASE}${path.startsWith("/en") ? path.replace("/en", "/fr") : path || "/fr"}`,
        "en-US": `${BASE}${path.startsWith("/fr") ? path.replace("/fr", "/en") : path === "" ? "/en" : path}`,
      },
    },
  }));
}
