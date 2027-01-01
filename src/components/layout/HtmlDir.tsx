"use client";

import { useEffect } from "react";
import { isRTL } from "@/i18n";

type Locale = (typeof isRTL)[keyof typeof isRTL] extends never ? string : string;

// Corrige lang/dir sur <html> après hydratation (SSR garde fr/LTR pour rester
// compatible avec le pré-rendu statique ; l'arabe passe en RTL côté client).
export function HtmlDir({ locale }: { locale: string }) {
  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dir = isRTL[locale as keyof typeof isRTL] ? "rtl" : "ltr";
  }, [locale]);
  return null;
}
