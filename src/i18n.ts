import { notFound } from "next/navigation";
import { getRequestConfig } from "next-intl/server";

export const locales = ["fr", "en", "es", "de", "it", "pt", "nl", "pl", "ar"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "fr";

export const localeNames: Record<Locale, string> = {
  fr: "Français",
  en: "English",
  es: "Español",
  de: "Deutsch",
  it: "Italiano",
  pt: "Português",
  nl: "Nederlands",
  pl: "Polski",
  ar: "العربية",
};

export const localeFlags: Record<Locale, string> = {
  fr: "🇫🇷",
  en: "🇬🇧",
  es: "🇪🇸",
  de: "🇩🇪",
  it: "🇮🇹",
  pt: "🇵🇹",
  nl: "🇳🇱",
  pl: "🇵🇱",
  ar: "🇸🇦",
};

export const isRTL: Record<Locale, boolean> = {
  fr: false,
  en: false,
  es: false,
  de: false,
  it: false,
  pt: false,
  nl: false,
  pl: false,
  ar: true,
};

export default getRequestConfig(async ({ locale, requestLocale }: any) => {
  const currentLocale = ((await requestLocale) ?? locale ?? defaultLocale) as Locale;
  if (!locales.includes(currentLocale)) notFound();

  return {
    locale: currentLocale,
    messages: (await import(`./messages/${currentLocale}.json`)).default,
  };
});