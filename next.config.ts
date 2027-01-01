import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n.ts");

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // La page d'accueil française est consolidée sur le domaine racine :
  // /fr (accueil) redirige en 308 vers / ; les sous-pages /fr/* restent en /fr.
  async redirects() {
    return [{ source: "/fr", destination: "/", permanent: true }];
  },
  // La racine du domaine (https://reosone.cloud/) sert la page d'accueil
  // française SANS redirection visible vers /fr (rewrite interne).
  // Les routes localisées /fr, /en… restent accessibles et conservent leur SEO.
  async rewrites() {
    return {
      beforeFiles: [{ source: "/", destination: "/fr" }],
      afterFiles: [],
      fallback: [],
    };
  },
  // En-têtes de sécurité recommandés (Safe Browsing / RGPD / clickjacking).
  // HSTS est déjà émis par Vercel ; pas de CSP stricte pour ne pas bloquer
  // GTM, AdSense, Supabase et les images distantes.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(self)",
          },
          { key: "X-DNS-Prefetch-Control", value: "on" },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
