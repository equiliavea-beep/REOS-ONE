import { NextIntlClientProvider } from "next-intl";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import type { Metadata } from "next";
import { locales, defaultLocale } from "@/i18n";
import { AuthProvider } from "@/context/AuthContext";
import { ogImage } from "@/lib/seo";

type Locale = (typeof locales)[number];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const url = `https://reosone.cloud/${locale}`;
  return {
    alternates: { canonical: url },
    openGraph: {
      url,
      images: [ogImage],
    },
  };
}

export default function LocaleLayout({
  children,
  params,
}: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  return (
    <Suspense fallback={null}>
      <LocaleProvider children={children} params={params as any} />
    </Suspense>
  );
}

async function LocaleProvider({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  if (!locale || !locales.includes(locale as Locale)) notFound();

  let messages;
  try {
    messages = (await import(`../../messages/${locale}.json`)).default;
  } catch (error) {
    console.error(`Failed to load messages for locale ${locale}`, error);
    messages = (await import(`../../messages/fr.json`)).default;
  }

  return (
    <AuthProvider>
      <NextIntlClientProvider locale={locale} messages={messages}>
        {children}
      </NextIntlClientProvider>
    </AuthProvider>
  );
}