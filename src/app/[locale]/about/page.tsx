"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Building2, Shield, Globe, Users } from "lucide-react";

// JSON-LD Schema.org FAQPage
const aboutFaqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Quelles sont les fonctionnalités principales de REOS ONE ?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "REOS ONE offre plus de 30 modules couvrant le foncier, la finance, la planification, la construction, le commercial, la gestion et l'analytique. Includes IA, BIM, CRM, documents, budgets, tâches et tableaux de bord décisionnels."
      }
    },
    {
      "@type": "Question",
      name: "REOS ONE est-il adapté aux petites entreprises ?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Oui, REOS ONE propose des formules adaptées aux petites structures (formule Individual) jusqu'aux grandes organisations (formule Enterprise sur devis). Chaque formule est évolutive."
      }
    },
    {
      "@type": "Question",
      name: "Comment REOS ONE assure-t-il la sécurité des données ?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "REOS ONE utilise le RLS (Row Level Security) avec isolation par organisation. Chaque organisation accède uniquement à ses propres données. Les mots de passe PAN ne sont pas stockés. Authentification renforcée et conformité RGPD."
      }
    },
    {
      "@type": "Question",
      name: "Quelle est la différence entre REOS ONE et autres logiciels immobiliers ?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "REOS ONE est une plateforme tout-en-un avec 31 modules intégrés, IA intégrée, PostGIS pour la géomatique, et une architecture multi-tenant. Pas besoin de multiples abonnements - tout est inclus."
      }
    },
  ],
};

// JSON-LD Schema.org Organization
const aboutOrganizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "REOS ONE",
  description:
    "Plateforme SaaS complète de gestion immobilière et construction. Plus de 30 modules, IA intégrée, sécurité RLS, conformité RGPD. Essai gratuit 72h.",
  url: "https://reosone.cloud/fr",
  logo: "https://reosone.cloud/fr/images/logo-reosone.png",
  foundingDate: "2024",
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

export default function AboutPage() {
  const locale = useLocale();
  const tNav = useTranslations("nav");

  // Inject JSON-LD schemas into head
  useEffect(() => {
    // Remove existing schemas if present
    const existingScripts = document.querySelectorAll('script[id="about-faq-schema"], script[id="about-org-schema"]');
    existingScripts.forEach(s => s.remove());

    // Add about FAQ schema
    const faqScript = document.createElement('script');
    faqScript.id = "about-faq-schema";
    faqScript.type = "application/ld+json";
    faqScript.text = JSON.stringify(aboutFaqSchema);
    document.head.appendChild(faqScript);

    // Add about organization schema
    const orgScript = document.createElement('script');
    orgScript.id = "about-org-schema";
    orgScript.type = "application/ld+json";
    orgScript.text = JSON.stringify(aboutOrganizationSchema);
    document.head.appendChild(orgScript);
  }, [aboutFaqSchema, aboutOrganizationSchema]);

  const pillars = [
    {
      icon: Building2,
      title: "Conçu pour l'immobilier et la construction",
      text: "REOS ONE centralise la gestion foncière, les projets, les budgets, les documents et les opérations dans une seule plateforme.",
    },
    {
      icon: Shield,
      title: "Fiable et sécurisé",
      text: "Isolation des données par organisation, contrôle d'accès par rôles et bonnes pratiques de sécurité pour protéger vos informations.",
    },
    {
      icon: Globe,
      title: "Multi-langue et multi-devises",
      text: "Interface disponible en plusieurs langues et gestion adaptée aux contextes internationaux (EUR, USD, GBP, CAD).",
    },
    {
      icon: Users,
      title: "Pour les équipes de terrain et de direction",
      text: "Des tableaux de bord clairs pour les décideurs et des outils opérationnels pour les équipes projet.",
    },
  ];

  return (
    <div className="min-h-screen bg-surface-950 text-slate-100">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-surface-950/80 backdrop-blur border-b border-surface-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href={`/${locale}`} className="font-medium text-white">REOS ONE</Link>
          <div className="hidden md:flex items-center gap-6 text-slate-400">
            <Link href={`/${locale}`} className="hover:text-white transition-colors">{tNav("features")}</Link>
            <Link href={`/${locale}/pricing`} className="hover:text-white transition-colors">{tNav("pricing")}</Link>
            <Link href={`/${locale}/about`} className="text-white">{tNav("about")}</Link>
            <Link href={`/${locale}/services`} className="hover:text-white transition-colors">{tNav("services")}</Link>
            <Link href={`/${locale}/contact`} className="hover:text-white transition-colors">{tNav("contact")}</Link>
          </div>
        </div>
      </nav>

      <main className="pt-32 pb-24 px-6 max-w-7xl mx-auto">
        <span className="text-xs uppercase tracking-widest text-slate-500">À propos</span>
        <h1 className="text-4xl md:text-6xl font-medium tracking-tight mt-4 text-white max-w-4xl">
          La plateforme de gestion immobilière et de construction.
        </h1>
        <p className="max-w-2xl mt-6 text-base text-slate-400 leading-relaxed">
          REOS ONE aide les promoteurs, gestionnaires et équipes projet à piloter leurs opérations foncières,
          financières et de construction depuis un espace unique, clair et sécurisé.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-16">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="border border-surface-800 rounded-2xl p-8 bg-surface-950/40">
                <Icon className="h-6 w-6 text-amber-400" />
                <h2 className="mt-5 text-xl font-medium text-white">{p.title}</h2>
                <p className="mt-3 text-sm text-slate-400 leading-relaxed">{p.text}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-20 border border-surface-800 rounded-2xl p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-medium text-white">Prêt à démarrer ?</h2>
            <p className="text-slate-400 mt-2">Essayez REOS ONE gratuitement pendant 72 heures.</p>
          </div>
          <Link href={`/${locale}/pricing`} className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-white text-surface-950 text-sm font-medium hover:bg-slate-200 transition-colors">
            Voir les tarifs
          </Link>
        </div>
      </main>
    </div>
  );
}
