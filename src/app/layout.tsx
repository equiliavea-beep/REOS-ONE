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
  title: "REOS ONE — Plateforme de Gestion Immobilière & Construction",
  description: "La plateforme SaaS tout-en-un pour la gestion de projets immobiliers, construction, et biens. Automatisez, suivez, et optimisez vos opérations.",
  metadataBase: new URL("https://reosone.cloud"),
  openGraph: {
    title: "REOS ONE — Plateforme de Gestion Immobilière & Construction",
    description: "La plateforme SaaS tout-en-un pour la gestion de projets immobiliers, construction, et biens.",
    type: "website",
    locale: "fr_FR",
    siteName: "REOS ONE",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fr"
      className={`${lyonDisplay.variable} ${suisseIntl.variable} ${robotoMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}