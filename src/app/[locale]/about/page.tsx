"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Building2, Shield, Globe, Users } from "lucide-react";

export default function AboutPage() {
  const locale = useLocale();
  const tNav = useTranslations("nav");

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
