"use client";

import { ModuleFeatureSuite } from "@/components/modules/ModuleFeatureSuite";

import { useTranslations, useLocale } from "next-intl";
import { DollarSign, Activity, Calendar, BarChart3, TrendingUp, FileText, Shield, Building2, Users, FolderOpen, HardHat, MapPin, Package, Gavel, BookOpen, Layout, Percent, FileCheck, Target, Layers, ShoppingCart, Home, Wrench, CheckCircle2, Clock, Mail, Menu, ChevronDown, CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ModuleCover } from "@/components/modules/ModuleCover";

const financeStats = [
  { label: "stats.budget_total", value: "1500000€", change: "+12%", trend: "up", icon: DollarSign, color: "text-purple-600", bg: "bg-purple-100" },
  { label: "stats.revenue", value: "850000€", change: "+8%", trend: "up", icon: TrendingUp, color: "text-green-600", bg: "bg-green-100" },
  { label: "stats.expenses", value: "450000€", change: "-5%", trend: "down", icon: Activity, color: "text-orange-600", bg: "bg-orange-100" },
  { label: "stats.cash_flow", value: "600000€", change: "+3%", trend: "up", icon: BarChart3, color: "text-blue-600", bg: "bg-blue-100" },
];

const recentTransactions = [
  { id: 1, description: "finance.transactions.parcel_1", amount: "-250000€", date: "2026-01-15", type: "expense" },
  { id: 2, description: "finance.transactions.rent_collect", amount: "+150000€", date: "2026-01-10", type: "income" },
  { id: 3, description: "finance.transactions.service_prov", amount: "-75000€", date: "2026-01-05", type: "expense" },
  { id: 4, description: "finance.transactions.grant_received", amount: "+100000€", date: "2026-01-01", type: "income" },
];

export default function FinanceBudgetPage() {
  const t = useTranslations("finance");
  const locale = useLocale();

  const quickActions = [
    { key: "new-budget", label: "actions.new_budget", icon: DollarSign, href: `/${locale}/dashboard/finance-budget/new` },
    { key: "view-reports", label: "actions.view_reports", icon: BarChart3, href: `/${locale}/dashboard/finance-budget/reports` },
    { key: "manage-projects", label: "actions.manage_projects", icon: Building2, href: `/${locale}/dashboard/finance-budget/projects` },
    { key: "export-data", label: "actions.export_data", icon: FolderOpen, href: `/${locale}/dashboard/finance-budget/export` },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <ModuleCover moduleKey="finance-budget" compact />
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-obsidian/10 pb-4">
          <div>
            <h1 className="font-modernera text-2xl font-bold text-walnut-shell">
              {t("title")}
            </h1>
            <p className="text-obsidian/60 text-sm">
              Budget global, prévisions annuelles et suivis par projet.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" asChild>
              <Link href={`/${locale}/dashboard/finance-budget/export`}>
                <FileText className="h-4 w-4" />
                Exporter
              </Link>
            </Button>
            <Button className="bg-amber-glow text-walnut-shell hover:opacity-90" asChild>
              <Link href={`/${locale}/dashboard/finance-budget/new`}>
                <CalendarDays className="h-4 w-4" />
                Nouveau budget
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Budget Overview */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-obsidian/10">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="font-modernera text-lg">{t("budget_overview")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  {financeStats.map((stat) => (
                    <div key={stat.label} className="p-4 rounded-[8px] border border-obsidian/10 bg-white dark:bg-obsidian/10">
                      <div className="flex items-start gap-3">
                        <stat.icon className={cn("h-6 w-6", stat.color)} aria-hidden="true" />
                        <div className="flex-1">
                          <p className="text-sm text-obsidian/60">{t(stat.label)}</p>
                          <p className="font-modernera text-2xl font-bold text-walnut-shell mt-1">{stat.value}</p>
                        </div>
                      </div>
                      <p className={cn("mt-2 text-xs", stat.trend === "up" ? "text-green-600" : "text-orange-600")}>
                        {stat.trend === "up" ? "↑" : "↓"} {stat.change}
                      </p>
                    </div>
                  ))}
                </div>

                <div>
                  <h3 className="font-modernera text-base text-walnut-shell mb-4">{t("budget_overview")}</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-sm text-obsidian/60">{t("total_budget")}</p>
                      <p className="font-modernera text-xl font-bold text-walnut-shell">1,500,000€</p>
                    </div>
                    <div>
                      <p className="text-sm text-obsidian/60">{t("annual_projection")}</p>
                      <p className="font-modernera text-xl font-bold text-amber-glow">1,850,000€</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="border-obsidian/10">
              <CardHeader>
                <CardTitle className="font-modernera text-lg">Actions Rapides</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {quickActions.map((action) => (
                    <Button
                      key={action.key}
                      variant="outline"
                      className="h-auto py-3 px-4 flex flex-col items-center gap-2 border-obsidian/15 hover:border-amber-glow hover:bg-amber-glow/5 text-walnut-shell"
                      asChild
                    >
                      <Link href={action.href}>
                        <action.icon className="h-5 w-5 text-amber-glow" />
                        <span className="text-xs font-medium text-center">{t(action.label)}</span>
                      </Link>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Revenue Chart */}
          <div className="space-y-6">
            <Card className="border-obsidian/10">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="font-modernera text-lg">{t("revenue_chart")}</CardTitle>
                <Button variant="ghost" size="sm">
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent>
                <div className="h-64 w-full rounded-[8px] border border-obsidian/10 bg-amber-glow/20 flex items-center justify-center flex-col gap-2">
                  <BarChart3 className="h-24 w-48 text-amber-glow" aria-hidden="true" />
                  <p className="text-obsidian/50 text-center text-sm">{t("no_data")}</p>
                </div>
              </CardContent>
            </Card>

            {/* Financial KPIs */}
            <Card className="border-obsidian/10">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="font-modernera text-lg">{t("financial_kpis")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-sm text-obsidian/60">{t("gross_margin")}</p>
                    <p className="font-modernera text-2xl font-bold text-walnut-shell">65%</p>
                  </div>
                  <div>
                    <p className="text-sm text-obsidian/60">{t("burn_rate")}</p>
                    <p className="font-modernera text-2xl font-bold text-amber-glow">12000€/mois</p>
                  </div>
                  <div>
                    <p className="text-sm text-obsidian/60">{t("runway")}</p>
                    <p className="font-modernera text-2xl font-bold text-green-600">18 mois</p>
                  </div>
                  <div>
                    <p className="text-sm text-obsidian/60">{t("currencies_supported")}</p>
                    <p className="font-modernera text-2xl font-bold text-blue-600">9</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Recent Transactions */}
        <Card className="border-obsidian/10">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="font-modernera text-lg">{t("recent_transactions")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {recentTransactions.map((tx) => (
                <div key={tx.id} className="flex items-start gap-3 p-3 rounded-[6px] hover:bg-obsidian/5 transition-colors">
                  <div className={cn(
                    "h-8 w-8 rounded-[4px] flex items-center justify-center flex-shrink-0",
                    tx.type === "income" && "bg-green-100 text-green-600",
                    tx.type === "expense" && "bg-red-100 text-red-600"
                  )}>
                    {tx.type === "income" && <TrendingUp className="h-4 w-4" />}
                    {tx.type === "expense" && <Activity className="h-4 w-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-walnut-shell">{t(tx.description.replace("finance.transactions.", "transactions."))}</p>
                    <p className="text-xs text-obsidian/50 truncate">{tx.amount}</p>
                  </div>
                  <span className="text-xs text-obsidian/40 whitespace-nowrap">{tx.date}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
      <ModuleFeatureSuite moduleKey="finance-budget" />
    </DashboardLayout>
  );
}