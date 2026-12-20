"use client";

import React from "react";
import { useTranslations, useLocale } from "next-intl";
import { DollarSign, Activity, Calendar, BarChart3, TrendingUp, FileText, Shield, Building2, Users, FolderOpen, HardHat, MapPin, Package, Gavel, BookOpen, Layout, Percent, FileCheck, Target, Layers, ShoppingCart, Home, Wrench, CheckCircle2, Clock, CheckCircle, Mail, Menu, ChevronDown, CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { locales } from "@/i18n";

type Locale = (typeof locales)[number];

const financeStats = [
  { label: "finance.stats.budget_total", value: "1500000€", change: "+12%", trend: "up", icon: DollarSign, color: "text-purple-600", bg: "bg-purple-100" },
  { label: "finance.stats.revenue", value: "850000€", change: "+8%", trend: "up", icon: TrendingUp, color: "text-green-600", bg: "bg-green-100" },
  { label: "finance.stats.expenses", value: "450000€", change: "-5%", trend: "down", icon: Activity, color: "text-orange-600", bg: "bg-orange-100" },
  { label: "finance.stats.cash_flow", value: "600000€", change: "+3%", trend: "up", icon: BarChart3, color: "text-blue-600", bg: "bg-blue-100" },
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
  const router = useRouter();

  const quickActions = [
    { key: "new-budget", label: "finance.actions.new_budget", icon: DollarSign, href: `/${locale}/dashboard/finance-budget/new` },
    { key: "view-reports", label: "finance.actions.view_reports", icon: BarChart3, href: `/${locale}/dashboard/finance-budget/reports` },
    { key: "manage-projects", label: "finance.actions.manage_projects", icon: Building2, href: `/${locale}/dashboard/finance-budget/projects` },
    { key: "export-data", label: "finance.actions.export_data", icon: FolderOpen, href: `/${locale}/dashboard/finance-budget/export` },
  ];

  return (
    <div className="min-h-screen bg-warm-parchment">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-warm-parchment/95 backdrop-blur-sm border-b border-obsidian/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-[6px] bg-walnut-shell flex items-center justify-center">
                <Building2 className="h-5 w-5 text-amber-glow" />
              </div>
              <span className="font-modernera text-xl font-bold text-walnut-shell">REOS ONE</span>
            </Link>
            <div className="hidden md:flex items-center gap-8">
              <Link href="#features" className="text-sm text-obsidian/70 hover:text-walnut-shell transition-colors">{t("nav.features")}</Link>
              <Link href="#modules" className="text-sm text-obsidian/70 hover:text-walnut-shell transition-colors">{t("nav.modules")}</Link>
              <Link href="#benefits" className="text-sm text-obsidian/70 hover:text-walnut-shell transition-colors">{t("nav.benefits")}</Link>
              <Link href="#pricing" className="text-sm text-obsidian/70 hover:text-walnut-shell transition-colors">{t("nav.pricing")}</Link>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" asChild>
                <Link href={`/${locale}/auth/login`}>{t("nav.login")}</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href={`/${locale}/auth/register`}>{t("nav.trial")}</Link>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <section className="py-32 lg:py-48 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Budget Overview Card */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="border-obsidian/10">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="font-modernera text-lg">{t("title")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    {financeStats.map((stat, i) => (
                      <div key={i} className="p-4 rounded-[8px] border border-obsidian/10 bg-white hover:border-amber-glow/50 transition-colors">
                        <div className="flex items-start gap-3">
                          <stat.icon className={cn("h-6 w-6", stat.color)} aria-hidden="true" />
                          <div className="flex-1">
                            <p className="text-sm text-obsidian/60">{t(stat.label)}</p>
                            <p className="font-modernera text-2xl font-bold text-walnut-shell mt-1">{stat.value}</p>
                          </div>
                        </div>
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

              {/* Quick Actions Card */}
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
                          <span className="text-xs font-medium text-center">{t(action.label.replace("finance.actions.", "actions."))}</span>
                        </Link>
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Revenue Chart Card */}
            <Card className="border-obsidian/10">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="font-modernera text-lg">{t("revenue_chart")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 w-full rounded-[8px] border border-obsidian/10 bg-amber-glow/20 flex items-center justify-center">
                  <BarChart3 className="h-24 w-48 text-amber-glow" aria-hidden="true" />
                  <p className="text-obsidian/50 text-center">{t("no_data")}</p>
                </div>
              </CardContent>
            </Card>

          </div>
        </div>
      </section>

      <section className="py-24 lg:py-32 bg-warm-parchment">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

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
      </section>
    </div>
  );
}
