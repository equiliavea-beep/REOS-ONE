"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const ADSENSE_CLIENT = "ca-pub-8634052650473065";

// All supported locales from src/i18n.ts
const LOCALES = new Set(["fr", "en", "es", "de", "it", "pt", "nl", "pl", "ar"]);

/**
 * Pages éditoriales/marketing autorisées à charger AdSense.
 * Volontairement exclu : authentification, tableau de bord, facturation
 * et pages légales (pas de publicité sur les écrans de connexion / compte).
 */
const ADSENSE_SEGMENTS = new Set([
  "",
  "pricing",
  "about",
  "services",
  "contact",
  "blog",
  "changelog",
  "roadmap",
  "careers",
]);

function isAllowedPath(pathname: string | null): boolean {
  if (!pathname) return false;
  const parts = pathname.split("/").filter(Boolean);
  // Strip any supported locale prefix
  if (parts[0] && LOCALES.has(parts[0])) parts.shift();
  if (parts.length === 0) return true;
  return ADSENSE_SEGMENTS.has(parts[0]);
}

export default function AdSenseLoader() {
  const pathname = usePathname();
  const allowed = isAllowedPath(pathname);

  useEffect(() => {
    if (!allowed) return;
    if (document.querySelector('script[data-reos-adsense="true"]')) return;
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
    script.crossOrigin = "anonymous";
    script.setAttribute("data-reos-adsense", "true");
    document.head.appendChild(script);
  }, [allowed]);

  return null;
}
