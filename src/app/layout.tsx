import type { Metadata } from "next";
import { Suspense } from "react";
import { DM_Serif_Display, Inter, Roboto_Mono } from "next/font/google";
import "./globals.css";
import { MODULES } from "@/config/modules";
import AdSenseLoader from "@/components/analytics/AdSenseLoader";

const lyonDisplay = DM_Serif_Display({
  variable: "--font-lyon-display",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const suisseIntl = Inter({
  variable: "--font-suisse-intl",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  display: "swap",
});

const robotoMono = Roboto_Mono({
  variable: "--font-roboto-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

const SITE_URL = "https://reosone.cloud";

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "REOS ONE",
  alternateName: "REOS ONE — Real Estate Operating System",
  description:
    "REOS ONE est la plateforme SaaS tout-en-un de gestion immobilière et construction : foncier, architecture BIM, chantier, finance, CRM, location et intelligence artificielle. Essai gratuit 72h.",
  url: SITE_URL,
  logo: `${SITE_URL}/images/logo-reosone.png`,
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "REOS ONE",
  url: SITE_URL,
  inLanguage: "fr-FR",
  description:
    "ONE PLATFORM. THE ENTIRE REAL ESTATE LIFECYCLE. Plateforme SaaS immobilière et construction avec IA, BIM 3D et cartographie.",
  publisher: { "@type": "Organization", name: "REOS ONE" },
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE_URL}/fr/dashboard?search={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

const softwareJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "REOS ONE — The Complete Real Estate Operating System",
  applicationCategory: "BusinessApplication",
  applicationSubCategory: "Real Estate & Construction Management Software",
  operatingSystem: "Web, iOS, Android",
  url: SITE_URL,
  description:
    "31 modules pour gérer l'intégralité du cycle de vie immobilier : foncier et acquisition, juridique, architecture et BIM 3D, matériaux, chantier, finitions, finance, patrimoine, location, CRM, marketplace et agents IA spécialisés.",
  featureList: MODULES.map((m) => m.name).join(" ; "),
  inLanguage: ["fr", "en"],
  offers: [
    {
      "@type": "Offer",
      name: "Essai gratuit 72 heures",
      price: "0",
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
    },
    {
      "@type": "Offer",
      name: "Individual",
      price: "9.50",
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
    },
    {
      "@type": "Offer",
      name: "Professional",
      price: "29.50",
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
    },
    {
      "@type": "Offer",
      name: "Business",
      price: "89.50",
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
    },
    {
      "@type": "Offer",
      name: "Business Plus",
      price: "124.75",
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
    },
  ],
  publisher: { "@type": "Organization", name: "REOS ONE" },
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default:
      "REOS ONE — Logiciel de Gestion Immobilière, Construction & BIM 3D | IA",
    template: "%s | REOS ONE",
  },
  description:
    "REOS ONE : la plateforme SaaS complète de gestion immobilière et construction. Suivez vos projets, automatisez vos opérations, gérez vos biens et partenaires. Essai gratuit 72h. 31 modules IA : foncier, architecture BIM 3D, chantier, finance, CRM, location et marketplace.",
  keywords: [
    "logiciel gestion immobilière",
    "logiciel promotion immobilière",
    "suivi de chantier",
    "BIM 3D",
    "gestion foncière",
    "logiciel construction BTP",
    "CRM immobilier",
    "gestion locative",
    "logiciel syndic",
    "ERP immobilier",
    "IA immobilière",
    "cartographie parcellaire",
    "devis travaux",
    "facturation immobilière",
    "REOS ONE",
    "real estate operating system",
  ],
  applicationName: "REOS ONE",
  category: "business",
  authors: [{ name: "REOS ONE" }],
  creator: "REOS ONE",
  publisher: "REOS ONE",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: "REOS ONE — The Complete Real Estate Operating System",
    description:
      "REOS ONE : la plateforme SaaS complète de gestion immobilière et construction. 31 modules IA : foncier, architecture BIM 3D, chantier, finance, CRM, location et marketplace. Essai gratuit 72h.",
    type: "website",
    locale: "fr_FR",
    alternateLocale: ["en_US"],
    siteName: "REOS ONE",
    url: SITE_URL,
    images: [
      {
        url: `${SITE_URL}/images/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: "REOS ONE — Plateforme de gestion immobilière et construction",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "REOS ONE — Real Estate Operating System",
    description:
      "REOS ONE : la plateforme SaaS complète de gestion immobilière et construction. 31 modules IA : foncier, BIM 3D, chantier, finance, CRM, location et marketplace. Essai gratuit 72h.",
    images: [`${SITE_URL}/images/og-image.jpg`],
  },
  verification: {
    google: "",
  },
  other: {
    "google-adsense-account": "ca-pub-8634052650473065",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fr"
      dir="ltr"
      className={`${lyonDisplay.variable} ${suisseIntl.variable} ${robotoMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {/* Google Analytics (gtag.js) */}
        <script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-17Q2DNJ83G"
        />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-17Q2DNJ83G');",
          }}
        />
        {/* Google AdSense : chargé uniquement sur les pages marketing (jamais
            sur les écrans de connexion, le tableau de bord ou les pages légales). */}
        <Suspense fallback={null}>
          <AdSenseLoader />
        </Suspense>
        {/* Données structurées JSON-LD */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
