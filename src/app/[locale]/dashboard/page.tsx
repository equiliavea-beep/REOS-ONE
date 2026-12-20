"use client";

import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useTranslations } from "next-intl";
import { Building2, Users, DollarSign, TrendingUp, Activity, MapPin, FileText, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { locales } from "@/i18n";

type Locale = (typeof locales)[number];

const stats = [
  { label: "dashboard.stats.projects", value: "12", change: "+2", trend: "up", icon: Building2, color: "text-blue-600", bg: "bg-blue-100" },
  { label: "dashboard.stats.active_sites", value: "5", change: "+1", trend: "up", icon: Activity, color: "text-orange-600", bg: "bg-orange-100" },
  { label: "dashboard.stats.team_members", value: "48", change: "+3", trend: "up", icon: Users, color: "text-green-600", bg: "bg-green-100" },
  { label: "dashboard.stats.budget", value: "2.4M€", change: "-5%", trend: "down", icon: DollarSign, color: "text-purple-600", bg: "bg-purple-100" },
];

const recentActivity = [
  { id: 1, action: "dashboard.activity.new_project", project: "Résidence Les Jardins", time: "2h", type: "create" },
  { id: 2, action: "dashboard.activity.permit_approved", project: "Bureaux Atlantis", time: "4h", type: "approve" },
  { id: 3, action: "dashboard.activity.budget_update", project: "Centre Commercial Ouest", time: "6h", type: "update" },
  { id: 3, action: "dashboard.activity.site_visit", project: "Immeuble Horizon", time: "1j", type: "visit" },
];

export default function DashboardPage() {
  const t = useTranslations("dashboard");
  const [locale, setLocale] = useState<Locale>("fr");

  useEffect(() => {
    const path = window.location.pathname;
    const match = path.match(/^\/([a-z]{2})\//);
    if (match && locales.includes(match[1] as Locale)) {
      setLocale(match[1] as Locale);
    }
  }, []);

  const quickActions = [
    { key: "new-project", label: "dashboard.actions.new_project", icon: Building2, href: `/${locale}/projects/new` },
    { key: "new-parcel", label: "dashboard.actions.new_parcel", icon: MapPin, href: `/${locale}/land-parcels/new` },
    { key: "new-tender", label: "dashboard.actions.new_tender", icon: FileText, href: `/${locale}/construction-tenders/new` },
    { key: "new-budget", label: "dashboard.actions.new_budget", icon: DollarSign, href: `/${locale}/finance-budget/new` },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-modernera text-3xl font-bold text-walnut-shell">
              {t("welcome")}
            </h1>
            <p className="text-obsidian/60 mt-1">{t("subtitle")}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="lg">
              {t("export_report")}
            </Button>
            <Button size="lg">
              {t("new_project")}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <Card key={stat.label} className="border-obsidian/10 hover:border-amber-glow/50 transition-colors">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-obsidian/60">{t(stat.label)}</p>
                    <p className="font-modernera text-2xl font-bold text-walnut-shell mt-1">{stat.value}</p>
                    <div className="flex items-center gap-1 mt-2">
                      <span className={cn("text-sm font-medium", stat.trend === "up" ? "text-green-600" : "text-red-600")}>
                        {stat.change}
                      </span>
                      <span className="text-xs text-obsidian/50">vs mois dernier</span>
                    </div>
                  </div>
                  <div className={cn("h-12 w-12 rounded-[8px] flex items-center justify-center", stat.bg)}>
                    <stat.icon className={cn("h-6 w-6", stat.color)} aria-hidden="true" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="border-obsidian/10">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="font-modernera text-lg">{t("recent_activity")}</CardTitle>
                <Button variant="ghost" size="sm">
                  {t("view_all")}
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivity.map((activity) => (
                    <div key={activity.id} className="flex items-start gap-4 p-3 rounded-[8px] hover:bg-obsidian/5 transition-colors">
                      <div className={cn(
                        "h-10 w-10 rounded-[6px] flex items-center justify-center flex-shrink-0",
                        activity.type === "create" && "bg-blue-100 text-blue-600",
                        activity.type === "approve" && "bg-green-100 text-green-600",
                        activity.type === "update" && "bg-amber-100 text-amber-600",
                        activity.type === "visit" && "bg-purple-100 text-purple-600"
                      )}>
                        {activity.type === "create" && <FileText className="h-5 w-5" />}
                        {activity.type === "approve" && <Clock className="h-5 w-5" />}
                        {activity.type === "update" && <DollarSign className="h-5 w-5" />}
                        {activity.type === "visit" && <MapPin className="h-5 w-5" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-walnut-shell">{t(activity.action)}</p>
                        <p className="text-sm text-obsidian/50 truncate">{activity.project}</p>
                      </div>
                      <span className="text-xs text-obsidian/40 whitespace-nowrap">{activity.time}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card className="border-obsidian/10">
              <CardHeader>
                <CardTitle className="font-modernera text-lg">{t("quick_actions")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {quickActions.map((action) => (
                    <Button
                      key={action.key}
                      variant="outline"
                      className="w-full justify-start gap-3 h-11"
                      asChild
                    >
                      <a href={action.href}>
                        <action.icon className="h-5 w-5" aria-hidden="true" />
                        <span>{t(action.label)}</span>
                      </a>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-obsidian/10 mt-4">
              <CardHeader>
                <CardTitle className="font-modernera text-lg">{t("upcoming_deadlines")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { name: "Permis de construire - Atlantis", date: "2026-01-15", status: "warning" },
                    { name: "Livraison phase 1 - Les Jardins", date: "2026-01-28", status: "info" },
                    { name: "Appel d'offres - Centre Ouest", date: "2026-02-05", status: "normal" },
                  ].map((deadline, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-[6px] bg-obsidian/5">
                      <div>
                        <p className="text-sm font-medium text-walnut-shell">{deadline.name}</p>
                        <p className="text-xs text-obsidian/50">{new Date(deadline.date).toLocaleDateString("fr-FR")}</p>
                      </div>
                      <span className={cn(
                        "px-2 py-1 text-xs rounded-full",
                        deadline.status === "warning" && "bg-amber-100 text-amber-700",
                        deadline.status === "info" && "bg-blue-100 text-blue-700",
                        deadline.status === "normal" && "bg-green-100 text-green-700"
                      )}>
                        {t(`deadline.${deadline.status}`)}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}