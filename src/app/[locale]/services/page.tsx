"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Map, Wallet, Hammer, LineChart, FileText, Headphones } from "lucide-react";

export default function ServicesPage() {
  const locale = useLocale();
  const tNav = useTranslations("nav");

  const services = [
    {
      icon: Map,
      title: "Gestion foncière",
      text: "Suivi des parcelles, statuts d'acquisition, documents et historique en un seul endroit.",
    },
    {
      icon: Hammer,
      title: "Pilotage de projets",
      text: "Planification, phases, tâches et coordination des équipes pour vos opérations de construction.",
    },
    {
      icon: Wallet,
      title: "Finance & budget",
      text: "Budgets, dépenses, suivi des coûts et visibilité sur la performance financière des projets.",
    },
    {
      icon: FileText,
      title: "Documents & conformité",
      text: "Centralisation des documents, traçabilité et accès sécurisé selon les rôles.",
    },
    {
      icon: LineChart,
      title: "Tableaux de bord",
      text: "Indicateurs clés pour suivre l'avancement, les risques et la santé de votre portefeuille.",
    },
    {
      icon: Headphones,
      title: "Accompagnement",
      text: "Mise en place, support et accompagnement selon votre formule (email, prioritaire ou dédié).",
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
            <Link href={`/${locale}/about`} className="hover:text-white transition-colors">{tNav("about")}</Link>
            <Link href={`/${locale}/services`} className="text-white">{tNav("services")}</Link>
            <Link href={`/${locale}/contact`} className="hover:text-white transition-colors">{tNav("contact")}</Link>
          </div>
        </div>
      </nav>

      <main className="pt-32 pb-24 px-6 max-w-7xl mx-auto">
        <span className="text-xs uppercase tracking-widest text-slate-500">Services</span>
        <h1 className="text-4xl md:text-6xl font-medium tracking-tight mt-4 text-white max-w-4xl">
          Tout ce qu'il faut pour piloter vos opérations.
        </h1>
        <p className="max-w-2xl mt-6 text-base text-slate-400 leading-relaxed">
          REOS ONE regroupe les modules essentiels pour la gestion immobilière et de construction,
          de l'acquisition foncière jusqu'au suivi opérationnel.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-16">
          {services.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.title} className="border border-surface-800 rounded-2xl p-8 bg-surface-950/40">
                <Icon className="h-6 w-6 text-amber-400" />
                <h2 className="mt-5 text-xl font-medium text-white">{s.title}</h2>
                <p className="mt-3 text-sm text-slate-400 leading-relaxed">{s.text}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-20 border border-surface-800 rounded-2xl p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-medium text-white">Voir la formule adaptée à votre équipe</h2>
            <p className="text-slate-400 mt-2">Comparez les plans et démarrez avec un essai gratuit de 72 heures.</p>
          </div>
          <Link href={`/${locale}/pricing`} className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-white text-surface-950 text-sm font-medium hover:bg-slate-200 transition-colors">
            Voir les tarifs
          </Link>
        </div>
      </main>
    </div>
  );
}
