"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Check } from "lucide-react";
import type { Plan } from "@/lib/billing/catalog";
import {
  getPlans,
  isTrial,
  isEnterprise,
  getEffectiveMonthlyPrice,
  getEffectiveAnnualTotal,
  getAnnualEquivalentMonthly,
  getAnnualSavings,
  getOldPriceMonthly,
  getActivePromotionForPlan,
  formatPrice,
} from "@/lib/billing/engine";

// JSON-LD Schema.org FAQPage
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Quelle est la différence entre les formules Individual et Professional ?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Individual est idéal pour les particuliers et petits cabinets (jusqu'à 3 projets, 5 Go de stockage). Professional est conçu pour les professionnels de l'immobilier avec jusqu'à 10 projets, 25 Go de stockage et des modules avancés."
      }
    },
    {
      "@type": "Question",
      name: "Proposez-essai gratuit ?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Oui, REOS ONE offre un essai gratuit de 72 heures sans engagement. Aucune carte bancaire n'est requise pour commencer."
      }
    },
    {
      "@type": "Question",
      name: "Puis-je passer de mensuel à annuel plus tard ?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Oui, vous pouvez changer de cycle de facturation à tout moment. L'annuel représente 10 mensualités (2 mois offerts) et vos données sont conservées intactes."
      }
    },
    {
      "@type": "Question",
      name: "Quels modules sont inclus dans chaque formule ?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Chaque formule REOS ONE inclut un jeu de modules différent. L'essai inclut les fonctionnalités de base (propriété, documents, budget, tâches). Les formules supérieures déverrouillent des modules avancés IA, BIM, CRM, et des fonctionnalités d'automatisation."
      }
    },
    {
      "@type": "Question",
      name: "Comment se fait la migration des données ?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "La migration des données est facilitée par des outils d'import CSV et des APIs d'intégration. Notre équipe support accompagne le processus de migration pour assurer la continuité de vos opérations."
      }
    },
  ],
};

// JSON-LD Schema.org BillingPage
const billingSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "REOS ONE - Gestion Immobilière et Construction",
  applicationCategory: "RealEstateSoftware",
  operatingSystem: "Web",
  url: "https://reosone.cloud/fr",
  author: {
    "@type": "Organization",
    name: "REOS ONE",
  },
  description:
    "Plateforme SaaS de gestion immobilière et construction avec modules de foncier, finance, planning, construction, commercial, management et analytics.",
};

export default function PricingPage() {
  const t = useTranslations("billing");
  const tNav = useTranslations("nav");
  const locale = useLocale();
  const plans = getPlans();
  const [isAnnual, setIsAnnual] = useState(false);
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".pricing-reveal",
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: ".pricing-reveal", start: "top 85%" }
        }
      );
    }, cardsRef);
    return () => ctx.revert();
  }, []);

  // Inject JSON-LD schemas into head
  useEffect(() => {
    // Remove existing schemas if present
    const existingScripts = document.querySelectorAll('script[id="faq-schema"], script[id="billing-schema"]');
    existingScripts.forEach(s => s.remove());

    // Add FAQ schema
    const faqScript = document.createElement('script');
    faqScript.id = "faq-schema";
    faqScript.type = "application/ld+json";
    faqScript.text = JSON.stringify(faqSchema);
    document.head.appendChild(faqScript);

    // Add billing schema
    const billingScript = document.createElement('script');
    billingScript.id = "billing-schema";
    billingScript.type = "application/ld+json";
    billingScript.text = JSON.stringify(billingSchema);
    document.head.appendChild(billingScript);
  }, [faqSchema, billingSchema]);

  const faqItems = t.raw("faq.items") as Array<{ q: string; a: string }>;

  return (
    <div ref={cardsRef} className="min-h-screen bg-surface-950 text-slate-100">
      {/* Navigation minimale */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-surface-950/80 backdrop-blur border-b border-surface-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href={`/${locale}`} className="font-medium text-white">REOS ONE</Link>
          <div className="hidden md:flex items-center gap-6 text-slate-400">
            <Link href={`/${locale}`} className="hover:text-white transition-colors">{tNav("features")}</Link>
            <Link href={`/${locale}/pricing`} className="hover:text-white transition-colors">{tNav("pricing")}</Link>
            <Link href={`/${locale}/about`} className="hover:text-white transition-colors">{tNav("about")}</Link>
            <Link href={`/${locale}/services`} className="hover:text-white transition-colors">{tNav("services")}</Link>
            <Link href={`/${locale}/contact`} className="hover:text-white transition-colors">{tNav("contact")}</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <header className="pt-32 pb-16 px-6 max-w-7xl mx-auto text-left">
        <span className="text-xs uppercase tracking-widest text-slate-500">{t("title")}</span>
        <h1 className="text-4xl md:text-6xl font-medium tracking-tight mt-4 text-white">{t("title")}</h1>
        <p className="max-w-2xl mt-6 text-base text-slate-400 leading-relaxed">{t("subtitle")}</p>
        {/* Sélecteur Mensuel / Annuel */}
        <div className="mt-10 inline-flex items-center gap-2 border border-surface-800 rounded-full p-1">
          <button
            onClick={() => setIsAnnual(false)}
            className={`px-5 py-2 text-sm rounded-full transition-colors ${!isAnnual ? "bg-surface-900 text-white" : "text-slate-400 hover:text-white"}`}
          >
            {t("toggle.monthly")}
          </button>
          <button
            onClick={() => setIsAnnual(true)}
            className={`px-5 py-2 text-sm rounded-full transition-colors ${isAnnual ? "bg-surface-900 text-white" : "text-slate-400 hover:text-white"}`}
          >
            {t("toggle.annual")}
          </button>
        </div>
        <p className="text-xs text-slate-500 mt-4">{t("annualNote")}</p>
      </header>

      {/* Grille des 6 offres */}
      <section className="pb-24 px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {plans.map((plan) => (
            <PlanCard key={plan.code} plan={plan} isAnnual={isAnnual} locale={locale} />
          ))}
        </div>
      </section>

      {/* Comparaison des quotas */}
      <section className="pb-24 px-6 max-w-7xl mx-auto border-t border-surface-800">
        <h2 className="text-2xl font-medium mt-16 mb-8 text-white">{t("limitsTitle")}</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-surface-800">
                <th className="text-left py-3 px-4 font-medium">Offre</th>
                <th className="text-center py-3 px-4 font-medium">{t("limits.users")}</th>
                <th className="text-center py-3 px-4 font-medium">{t("limits.projects")}</th>
                <th className="text-center py-3 px-4 font-medium">{t("limits.storage")}</th>
              </tr>
            </thead>
            <tbody>
              {plans.map((plan) => (
                <tr key={plan.code} className="border-b border-surface-800/60">
                  <td className="py-3 px-4">{plan.name}</td>
                  <td className="text-center py-3 px-4">{formatLimit(plan.limits.maxUsers)}</td>
                  <td className="text-center py-3 px-4">{formatLimit(plan.limits.maxProjects)}</td>
                  <td className="text-center py-3 px-4">{formatLimit(plan.limits.maxStorageGb)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ */}
      <section className="pb-24 px-6 max-w-4xl mx-auto border-t border-surface-800">
        <h2 className="text-2xl font-medium mt-16 mb-8 text-white">{t("faq.title")}</h2>
        <div className="space-y-6">
          {faqItems.map((item, i) => (
            <div key={i} className="border border-surface-800 rounded-lg p-6">
              <h3 className="font-medium text-white">{item.q}</h3>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Conditions */}
      <section className="pb-24 px-6 max-w-4xl mx-auto border-t border-surface-800">
        <h2 className="text-2xl font-medium mt-16 mb-8 text-white">{t("conditionsTitle")}</h2>
        <div className="space-y-4">
          <p className="text-sm text-slate-400 leading-relaxed">{t("conditions.subscription")}</p>
          <p className="text-sm text-slate-400 leading-relaxed">{t("conditions.cancellation")}</p>
        </div>
      </section>

      {/* Pied de page */}
      <footer className="border-t border-surface-800 py-12 px-6 text-center text-sm text-slate-400">
        <p>REOS ONE — {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
}

// ---------------------------------------------------------------------------

function PlanCard({ plan, isAnnual, locale }: { plan: Plan; isAnnual: boolean; locale: string }) {
  const t = useTranslations("billing");
  const promo = getActivePromotionForPlan(plan.code);
  const showPromo = promo !== null;
  const effectiveMonthly = getEffectiveMonthlyPrice(plan);
  const annualTotal = isAnnual ? getEffectiveAnnualTotal(plan) : null;
  const annualSavingsValue = isAnnual ? getAnnualSavings(plan) : null;
  const oldPrice = getOldPriceMonthly(plan);

  let priceText: string;
  let priceNote: string;
  if (isTrial(plan)) {
    priceText = t("trial.price");
    priceNote = t("trial.period");
  } else if (isEnterprise(plan)) {
    priceText = t("customQuote");
    priceNote = "";
  } else if (isAnnual && annualTotal !== null) {
    priceText = formatPrice(annualTotal)!;
    const equiv = getAnnualEquivalentMonthly(plan);
    priceNote = equiv !== null ? `${t("annual.equivalent")} ${formatPrice(equiv)}` : "";
  } else if (effectiveMonthly !== null) {
    priceText = formatPrice(effectiveMonthly)!;
    priceNote = t("perMonth");
  } else {
    priceText = t("customQuote");
    priceNote = "";
  }

  let ctaLabel: string;
  if (isTrial(plan)) ctaLabel = t("trial.cta");
  else if (isEnterprise(plan)) ctaLabel = t("contactSales");
  else ctaLabel = t("choose");

  return (
    <div className="pricing-reveal border border-surface-800 rounded-lg p-8 flex flex-col justify-between">
      <div>
        <h3 className="text-2xl font-medium text-white">{plan.name}</h3>
        <p className="text-sm text-slate-400 mt-2">{plan.description}</p>

        {/* Prix */}
        <div className="mt-8 mb-6">
          {showPromo && (
            <div className="mb-4 flex items-baseline gap-3">
              <span className="text-sm text-slate-500 line-through">{formatPrice(oldPrice)}</span>
              <span className="text-xs text-slate-500">{t("promo.oldPrice")}</span>
            </div>
          )}
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-medium">{priceText}</span>
            {priceNote && <span className="text-sm text-slate-400">{priceNote}</span>}
          </div>
          {showPromo && (
            <div className="mt-2 flex items-center gap-2">
              <span className="text-xs bg-[#b75928] text-white px-2 py-0.5 rounded-full">{t("promo.badge")}</span>
              <span className="text-xs text-[#b75928]">{t("promo.promoPrice")}: {formatPrice(promo.promoPrice)}</span>
            </div>
          )}
          {isAnnual && annualSavingsValue !== null && (
            <p className="text-xs text-slate-400 mt-1">
              {t("annual.savings")}: {formatPrice(annualSavingsValue)}
            </p>
          )}
        </div>

        {/* Limites */}
        <div className="space-y-1 text-sm text-slate-400 border-t border-surface-800 pt-6 mb-6">
          <div className="flex justify-between"><span>{t("limits.users")}</span><span>{formatLimit(plan.limits.maxUsers)}</span></div>
          <div className="flex justify-between"><span>{t("limits.projects")}</span><span>{formatLimit(plan.limits.maxProjects)}</span></div>
          <div className="flex justify-between"><span>{t("limits.storage")}</span><span>{formatLimit(plan.limits.maxStorageGb)}</span></div>
        </div>

        {/* Fonctionnalités */}
        <ul className="space-y-2 mb-8">
          {plan.features.map((f) => (
            <li key={f} className="flex items-start gap-2 text-sm">
              <Check className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
              <span>{f}</span>
            </li>
          ))}
        </ul>
      </div>

      <div>
        {isEnterprise(plan) ? (
          <Link
            href={`/${locale}/contact`}
            className="block w-full py-3 rounded-full bg-[#1c1c1c] text-white text-sm font-medium text-center transition-colors hover:bg-[#262626]"
          >
            {ctaLabel}
          </Link>
        ) : (
          <Link
            href={isTrial(plan)
              ? `/${locale}/auth/register?plan=trial`
              : `/${locale}/subscribe?plan=${plan.code}&cycle=${isAnnual ? "annual" : "monthly"}`}
            className="block w-full py-3 rounded-full bg-[#1c1c1c] text-white text-sm font-medium text-center transition-colors hover:bg-[#262626]"
          >
            {ctaLabel}
          </Link>
        )}
      </div>
    </div>
  );
}

function formatLimit(value: number | null): string {
  if (value === null) return "Illimité";
  return String(value);
}
