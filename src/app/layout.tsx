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

export const metadata: Metadata = {
  metadataBase: new URL("https://reosone.cloud"),
  title: {
    default: "REOS ONE — Plateforme de Gestion Immobilière & Construction",
    template: "%s — REOS ONE",
  },
  description:
    "REOS ONE est une plateforme SaaS tout-en-un pour la gestion immobilière et de construction : projets, chantiers, documents, budgets, CRM, abonnements CAH et tableaux de bord.",
  keywords: [
    "immobilier",
    "construction",
    "gestion de projets",
    "CRM",
    "budgets",
    "abonnements",
    "REOS ONE",
  ],
  openGraph: {
    title: "REOS ONE — Plateforme de Gestion Immobilière & Construction",
    description:
      "REOS ONE est une plateforme SaaS tout-en-un pour la gestion immobilière et de construction : projets, chantiers, documents, budgets, CRM, abonnements CAH et tableaux de bord.",
    type: "website",
    url: "https://reosone.cloud",
    siteName: "REOS ONE",
    locale: "fr_FR",
    images: [
      {
        url: "/images/features/construction.jpg",
        width: 1200,
        height: 630,
        alt: "REOS ONE — Plateforme de Gestion Immobilière & Construction",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "REOS ONE — Plateforme de Gestion Immobilière & Construction",
    description:
      "REOS ONE est une plateforme SaaS tout-en-un pour la gestion immobilière et de construction : projets, chantiers, documents, budgets, CRM, abonnements CAH et tableaux de bord.",
    images: [
      {
        url: "/images/features/construction.jpg",
        alt: "REOS ONE — Plateforme de Gestion Immobilière & Construction",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
  },
  alternates: {
    languages: {
      fr: "/fr",
      en: "/en",
      es: "/es",
      de: "/de",
      it: "/it",
      pt: "/pt",
      nl: "/nl",
      pl: "/pl",
      ar: "/ar",
    },
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "REOS ONE",
  url: "https://reosone.cloud",
  logo: "https://reosone.cloud/favicon.ico",
  description:
    "REOS ONE est une plateforme SaaS tout-en-un pour la gestion immobilière et de construction : projets, chantiers, documents, budgets, CRM, abonnements CAH et tableaux de bord.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fr"
      className={`${lyonDisplay.variable} ${suisseIntl.variable} ${robotoMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}