/**
 * N'accepte qu'un chemin relatif strictement interne (même origine).
 * Protège les redirections post-login / post-inscription contre les open-redirects.
 */
export function safeInternalPath(
  raw: string | null | undefined,
  fallback: string
): string {
  if (!raw || typeof raw !== "string") return fallback;
  if (!raw.startsWith("/")) return fallback;
  if (raw.startsWith("//") || raw.startsWith("/\\")) return fallback;
  if (/[\r\n\t]/.test(raw)) return fallback;
  try {
    const base =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://reosone.cloud";
    const url = new URL(raw, base);
    if (url.origin !== base) return fallback;
    return `${url.pathname}${url.search}${url.hash}` || fallback;
  } catch {
    return fallback;
  }
}
