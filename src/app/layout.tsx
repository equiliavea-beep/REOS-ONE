import type { Metadata } from "next";
import { DM_Serif_Display, Inter, Roboto_Mono } from "next/font/google";
import "./globals.css";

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

// JSON-LD Schema.org Organization
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "REOS ONE",
  description:
    "Plateforme SaaS complète de gestion immobilière et construction. Suivez vos projets, automatisez vos opérations, gérez vos biens et partenaires. Essai gratuit 72h.",
  url: "https://reosone.cloud/fr",
  logo: "https://reosone.cloud/fr/images/logo-reosone.png",
  address: {
    "@type": "PostalAddress",
    addressCountry: "France",
    addressLocality: "Paris",
  },
  sameAs: [
    "https://www.linkedin.com/company/reos-one",
    "https://twitter.com/reosone",
  ],
};

// JSON-LD Schema.org WebSite
const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "REOS ONE",
  url: "https://reosone.cloud/fr",
  description:
    "Plateforme SaaS complète de gestion immobilière et construction. Suivez vos projets, automatisez vos opérations, gérez vos biens et partenaires. Essai gratuit 72h.",
  publisher: {
    "@type": "Organization",
    name: "REOS ONE",
  },
};

export const metadata: Metadata = {
  title: {
    default: "REOS ONE — Plateforme de Gestion Immobilière & Construction",
    template: "| %s",
  },
  description:
    "REOS ONE : la plateforme SaaS complète de gestion immobilière et construction. Suivez vos projets, automatisez vos opérations, gérez vos biens et partenaires. Inscription essai gratuit 72h.",
  metadataBase: new URL("https://reosone.cloud/fr"),
  openGraph: {
    title: "REOS ONE — Plateforme de Gestion Immobilière & Construction",
    description:
      "REOS ONE : la plateforme SaaS complète de gestion immobilière et construction. Suivez vos projets, automatisez vos opérations, gérez vos biens et partenaires.",
    type: "website",
    locale: "fr_FR",
    siteName: "REOS ONE",
    url: "https://reosone.cloud/fr",
    images: [
      {
        url: "https://reosone.cloud/fr/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "REOS ONE - Plateforme de gestion immobilière et construction",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "REOS ONE — Plateforme de Gestion Immobilière & Construction",
    description:
      "REOS ONE : la plateforme SaaS complète de gestion immobilière et construction.",
    images: ["https://reosone.cloud/fr/images/og-image.jpg"],
  },
  // Google AdSense configuration
  additionalMetadata: [
    {
      name: "google-adsense-account",
      content: "ca-pub-8634052650473065",
    },
  ],
  // JSON-LD structured data
  scripts: [
    {
      id: "organization-schema",
      type: "application/ld+json",
      children: JSON.stringify(organizationJsonLd),
    },
    {
      id: "website-schema",
      type: "application/ld+json",
      children: JSON.stringify(websiteJsonLd),
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fr"
      className={`${lyonDisplay.variable} ${suisseIntl.variable} ${robotoMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}
        {/* Google AdSense script */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8634052650473065"
          crossorigin="anonymous"
        >
        </script>
        <script>
          // Initialize AdSense after page load
          window.addEventListener("load", () => {
            (adsbygoogle = window.adsbygoogle || []).push({});
          });
        </script>
      </body>
    </html>
  );
}