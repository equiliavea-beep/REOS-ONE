import type { Metadata } from "next";

/**
 * Les espaces de travail sont des pages applicatives privées :
 * elles ne doivent pas être indexées par les moteurs de recherche.
 * Les pages marketing (/, /pricing, /services, /contact…) restent indexables.
 */
export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function DashboardSegmentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
