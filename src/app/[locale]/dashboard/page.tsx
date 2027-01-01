"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useLocale, useTranslations } from "next-intl";
import {
  Activity,
  BarChart3,
  BookOpen,
  Box,
  Building,
  Building2,
  Calculator,
  CheckCircle2,
  ChevronRight,
  Clock,
  Database,
  DollarSign,
  FileCheck,
  FileSignature,
  FileText,
  FolderOpen,
  Gavel,
  HardHat,
  Home,
  Layout,
  MapPin,
  Megaphone,
  Package,
  Percent,
  Plug,
  Receipt,
  Search,
  Shield,
  ShieldCheck,
  ShoppingCart,
  TrendingUp,
  Triangle,
  Truck,
  UserCog,
  Users,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MODULES, MODULE_CATEGORIES } from "@/config/modules";
import { getModuleImage } from "@/config/module-images";
import { useDashboardData } from "@/lib/use-dashboard-data";
import { cn } from "@/lib/utils";

const MODULE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "land-parcels": MapPin,
  "land-acquisition": FileText,
  "land-zoning": Shield,
  "finance-budget": Calculator,
  "finance-accounting": BookOpen,
  "finance-cashflow": Activity,
  "finance-invoices": Receipt,
  "finance-tax": Percent,
  "planning-master": Layout,
  "planning-permits": FileCheck,
  "planning-design": Triangle,
  "planning-bim": Box,
  "construction-tenders": Gavel,
  "construction-contracts": FileSignature,
  "construction-site": Activity,
  "construction-quality": ShieldCheck,
  "construction-procurement": Package,
  "sales-marketing": Megaphone,
  "sales-reservations": ShoppingCart,
  "sales-delivery": Truck,
  "sales-crm": Users,
  "management-leases": Home,
  "management-maintenance": Wrench,
  "management-assets": Building2,
  "documents-ged": FolderOpen,
  "documents-compliance": CheckCircle2,
  "analytics-dashboard": BarChart3,
  "analytics-bi": TrendingUp,
  "admin-organizations": Building,
  "admin-users": UserCog,
  "admin-integrations": Plug,
};

export default function DashboardPage() {
  const t = useTranslations("dashboard");
  const locale = useLocale();
  const [moduleQuery, setModuleQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const { stats, activity, deadlines } = useDashboardData();

  // Création idempotente du profil / de l'organisation au premier accès au SaaS
  useEffect(() => {
    void fetch("/api/org/bootstrap", { method: "POST" }).catch(() => {});
  }, []);

  const statCards = [
    { label: "Enregistrements", value: String(stats.records), hint: "Tous modules confondus", icon: Database, color: "text-blue-600", bg: "bg-blue-100" },
    { label: "Modules utilisés", value: `${stats.modulesUsed} / ${MODULES.length}`, hint: "Modules avec des données", icon: Layout, color: "text-orange-600", bg: "bg-orange-100" },
    { label: "Actions au journal", value: String(stats.journalActions), hint: "Traçabilité locale", icon: Activity, color: "text-green-600", bg: "bg-green-100" },
    { label: "Échéances à venir", value: String(stats.deadlines), hint: "Dates de vos enregistrements", icon: Clock, color: "text-purple-600", bg: "bg-purple-100" },
  ];

  const quickActions = [
    { key: "new-project", label: "actions.new_project", icon: Layout, href: `/${locale}/dashboard/planning-master` },
    { key: "new-parcel", label: "actions.new_parcel", icon: MapPin, href: `/${locale}/dashboard/land-parcels` },
    { key: "new-tender", label: "actions.new_tender", icon: Gavel, href: `/${locale}/dashboard/construction-tenders` },
    { key: "new-budget", label: "actions.new_budget", icon: DollarSign, href: `/${locale}/dashboard/finance-budget` },
  ];

  const categoriesWithModules = useMemo(
    () =>
      MODULE_CATEGORIES.map((category) => ({
        ...category,
        modules: MODULES.filter(
          (mod) => mod.is_enabled && mod.category === category.key
        ),
      })).filter((category) => category.modules.length > 0),
    []
  );

  const filteredModules = useMemo(() => {
    const query = moduleQuery.trim().toLowerCase();
    return MODULES.filter((mod) => {
      if (!mod.is_enabled) return false;
      if (activeCategory !== "all" && mod.category !== activeCategory) return false;
      if (!query) return true;
      return (
        mod.name.toLowerCase().includes(query) ||
        (mod.description || "").toLowerCase().includes(query)
      );
    });
  }, [moduleQuery, activeCategory]);

  const exportReport = () => {
    const lines = [
      ["Indicateur", "Valeur"],
      ...statCards.map((stat) => [stat.label, stat.value]),
    ];
    const csv = "\uFEFF" + lines.map((line) => line.map((cell) => `"${cell}"`).join(";")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `reos-one-rapport-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              {t("welcome")}
            </h1>
            <p className="mt-1 text-slate-600">{t("subtitle")}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="lg" onClick={exportReport} className="border-slate-300 text-slate-700 hover:bg-slate-100">
              {t("export_report")}
            </Button>
            <Button size="lg" asChild className="border-slate-900 bg-slate-900 text-white hover:bg-slate-800 hover:text-white">
              <Link href={`/${locale}/dashboard/planning-master`}>
                {t("new_project")}
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => (
            <Card key={stat.label} className="border-slate-200 transition-colors hover:border-amber-300">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-slate-600">{stat.label}</p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">{stat.value}</p>
                    <p className="mt-2 text-xs text-slate-500">{stat.hint}</p>
                  </div>
                  <div className={cn("flex h-12 w-12 items-center justify-center rounded-lg", stat.bg)}>
                    <stat.icon className={cn("h-6 w-6", stat.color)} aria-hidden="true" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Card className="border-slate-200">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg font-semibold text-slate-900">{t("recent_activity")}</CardTitle>
                <Button variant="ghost" size="sm" asChild className="text-slate-600 hover:bg-slate-100">
                  <Link href={`/${locale}/dashboard/analytics-dashboard`}>{t("view_all")}</Link>
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {activity.length === 0 && (
                    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-slate-200 px-4 py-10 text-center">
                      <Activity className="h-6 w-6 text-slate-300" aria-hidden="true" />
                      <p className="text-sm font-medium text-slate-700">Aucune activité récente</p>
                      <p className="max-w-sm text-xs text-slate-500">
                        Vos actions (créations, modifications, validations) dans les modules
                        apparaîtront ici. Ouvrez un module pour créer votre premier enregistrement.
                      </p>
                    </div>
                  )}
                  {activity.map((item, index) => (
                    <div key={`${item.at}-${index}`} className="flex items-start gap-4 rounded-lg p-3 transition-colors hover:bg-slate-50">
                      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                        <Activity className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-slate-900">{item.action}</p>
                        <p className="truncate text-sm text-slate-500">{item.moduleTitle}</p>
                      </div>
                      <span className="whitespace-nowrap text-xs text-slate-400">
                        {new Date(item.at).toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <Card className="border-slate-200">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-slate-900">{t("quick_actions")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {quickActions.map((action) => (
                    <Button
                      key={action.key}
                      variant="outline"
                      className="h-11 w-full justify-start gap-3 border-slate-200 text-slate-700 hover:bg-slate-50"
                      asChild
                    >
                      <Link href={action.href}>
                        <action.icon className="h-5 w-5" aria-hidden="true" />
                        <span>{t(action.label)}</span>
                      </Link>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-slate-900">{t("upcoming_deadlines")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {deadlines.length === 0 && (
                    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-slate-200 px-4 py-10 text-center">
                      <Clock className="h-6 w-6 text-slate-300" aria-hidden="true" />
                      <p className="text-sm font-medium text-slate-700">Aucune échéance planifiée</p>
                      <p className="max-w-sm text-xs text-slate-500">
                        Les dates futures saisies dans vos enregistrements (permis, factures,
                        contrats, livraisons…) s&apos;afficheront ici automatiquement.
                      </p>
                    </div>
                  )}
                  {deadlines.map((deadline, index) => {
                    const tone = /(retard|impay|refus|critique|alerte|expir)/i.test(deadline.status || "")
                      ? "warning"
                      : /(cours|instruction|analys|attente)/i.test(deadline.status || "")
                        ? "info"
                        : "normal";
                    return (
                      <Link
                        key={`${deadline.moduleKey}-${deadline.date}-${index}`}
                        href={`/${locale}/dashboard/${deadline.moduleKey}`}
                        className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 p-3 transition-colors hover:bg-amber-50"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-900">{deadline.title}</p>
                          <p className="truncate text-xs text-slate-500">
                            {deadline.moduleTitle} · {new Date(`${deadline.date}T00:00:00`).toLocaleDateString("fr-FR")}
                          </p>
                        </div>
                        {deadline.status && (
                          <span className={cn(
                            "flex-shrink-0 rounded-full px-2 py-1 text-xs",
                            tone === "warning" && "bg-amber-100 text-amber-700",
                            tone === "info" && "bg-blue-100 text-blue-700",
                            tone === "normal" && "bg-green-100 text-green-700"
                          )}>
                            {deadline.status}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Hub modules */}
        <section aria-labelledby="all-modules-title" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#002934]/10 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#002934]">
                <Layout className="h-3.5 w-3.5" aria-hidden="true" />
                {MODULES.length} modules métiers
              </span>
              <h2 id="all-modules-title" className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                Tous vos modules
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Cliquez sur un module pour accéder à son espace de travail, ses données et ses actions.
              </p>
            </div>
            <div className="relative w-full lg:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <Input
                value={moduleQuery}
                onChange={(event) => setModuleQuery(event.target.value)}
                placeholder="Rechercher un module…"
                className="border-slate-200 pl-9 text-slate-900"
                aria-label="Rechercher un module"
                data-testid="dashboard-module-search"
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Catégories de modules">
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === "all"}
              onClick={() => setActiveCategory("all")}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                activeCategory === "all"
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
              )}
            >
              Tous ({MODULES.length})
            </button>
            {categoriesWithModules.map((category) => (
              <button
                key={category.key}
                type="button"
                role="tab"
                aria-selected={activeCategory === category.key}
                onClick={() => setActiveCategory(category.key)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                  activeCategory === category.key
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
                )}
              >
                {category.label} ({category.modules.length})
              </button>
            ))}
          </div>

          {filteredModules.length === 0 ? (
            <div className="mt-8 flex flex-col items-center gap-3 rounded-xl border border-dashed border-slate-200 py-12 text-center">
              <Search className="h-6 w-6 text-slate-400" aria-hidden="true" />
              <p className="text-sm font-medium text-slate-900">Aucun module ne correspond à votre recherche</p>
              <button
                type="button"
                onClick={() => {
                  setModuleQuery("");
                  setActiveCategory("all");
                }}
                className="text-sm font-medium text-amber-700 underline-offset-4 hover:underline"
              >
                Réinitialiser les filtres
              </button>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredModules.map((mod) => {
                const Icon = MODULE_ICONS[mod.key] || FolderOpen;
                const category = MODULE_CATEGORIES.find((cat) => cat.key === mod.category);
                return (
                  <Link
                    key={mod.key}
                    href={`/${locale}/dashboard/${mod.key}`}
                    className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#002934]/50 hover:shadow-md"
                    data-testid={`module-card-${mod.key}`}
                  >
                    <div className="relative h-28 overflow-hidden bg-slate-900">
                      <Image
                        src={getModuleImage(mod.key)}
                        alt={mod.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 380px"
                        className="object-cover opacity-80 transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
                      <div className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-lg bg-[#b75928] text-white shadow">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <span className="absolute right-3 top-3 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white backdrop-blur-sm">
                        {category?.label || mod.category}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <h3 className="text-sm font-semibold text-slate-900 transition-colors group-hover:text-[#002934]">
                        {mod.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-500">
                        {mod.description}
                      </p>
                      <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-slate-700">
                        Ouvrir le module
                        <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
