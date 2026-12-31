"use client";

import { ModuleFeatureSuite } from "@/components/modules/ModuleFeatureSuite";

import { useTranslations, useLocale } from "next-intl";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  Banknote,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  FileText,
  Landmark,
  RefreshCcw,
  TrendingUp,
  Wallet,
  ArrowLeftRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ModuleCover } from "@/components/modules/ModuleCover";

type CashFlowEntry = {
  id: string;
  date: string;
  label: string;
  category: string;
  amount: number;
  type: "inflow" | "outflow";
  status: "validée" | "en_cours" | "prévue";
};

type CreditLine = {
  id: string;
  bank: string;
  type: string;
  limit: number;
  drawn: number;
  rate: number;
  maturity: string;
  status: "active" | "pending" | "overduite";
};

const entries: CashFlowEntry[] = [
  { id: "CF-2026-0001", date: "2026-12-05", label: "Loyers – immeubles gestion", category: "Loyers", amount: 185000, type: "inflow", status: "validée" },
  { id: "CF-2026-0002", date: "2026-12-08", label: "Vente unités d'habitation rés. A", category: "Ventes", amount: 2400000, type: "inflow", status: "en_cours" },
  { id: "CF-2026-0003", date: "2026-12-10", label: "Sous-traitance – gros œuvre", category: "Charges", amount: -320000, type: "outflow", status: "validée" },
  { id: "CF-2026-0004", date: "2026-12-12", label: "Rémunérations – équipe chantier", category: "Personnel", amount: -95000, type: "outflow", status: "en_cours" },
  { id: "CF-2026-0005", date: "2026-12-15", label: "Subvention régionale – phase 2", category: "Subventions", amount: 450000, type: "inflow", status: "prévue" },
  { id: "CF-2026-0006", date: "2026-12-18", label: "Frais de démolition et terrassement", category: "Charges", amount: -145000, type: "outflow", status: "validée" },
  { id: "CF-2026-0007", date: "2026-12-20", label: "TVA collectée – obligation mensuelle", category: "TVA", amount: -78000, type: "outflow", status: "prévue" },
  { id: "CF-2026-0008", date: "2026-12-25", label: "Revenus location commerciale", category: "Loyers", amount: 62000, type: "inflow", status: "prévue" },
];

const creditLines: CreditLine[] = [
  { id: "CR-001", bank: "Banque Populaire", type: "Ligne de crédit récurrent", limit: 1500000, drawn: 980000, rate: 4.2, maturity: "2027-06", status: "active" },
  { id: "CR-002", bank: "Crédit Mutuel", type: "Prêt investissement", limit: 2500000, drawn: 1750000, rate: 3.8, maturity: "2029-12", status: "active" },
  { id: "CR-003", bank: "Banque Postale", type: "Ligne de trésorerie", limit: 500000, drawn: 0, rate: 5.1, maturity: "2026-12-31", status: "pending" },
  { id: "CR-004", bank: "Investisseurs privés", type: "Financement projet", limit: 1200000, drawn: 420000, rate: 7.5, maturity: "2028-03", status: "overduite" },
];

const stats = [
  { label: "Solde de trésorerie", value: "2 850 000 €", change: "+18%", trend: "up", icon: Wallet, color: "text-green-600", bg: "bg-green-100" },
  { label: "Flux entrants (M)", value: "3 230 000 €", change: "+12%", trend: "up", icon: ArrowUpRight, color: "text-blue-600", bg: "bg-blue-100" },
  { label: "Flux sortants (M)", value: "2 950 000 €", change: "-4%", trend: "down", icon: ArrowDownRight, color: "text-orange-600", bg: "bg-orange-100" },
  { label: "Période de couverture", value: "11 mois", change: "+2 mois", trend: "up", icon: CalendarDays, color: "text-purple-600", bg: "bg-purple-100" },
];

const statusLabels: Record<CashFlowEntry["status"], string> = {
  validée: "Validée",
  en_cours: "En cours",
  "prévue": "Prévue",
};

const statusStyles: Record<CashFlowEntry["status"], string> = {
  validée: "bg-green-100 text-green-700",
  en_cours: "bg-blue-100 text-blue-700",
  "prévue": "bg-amber-glow/20 text-amber-700",
};

const creditStatusLabels: Record<CreditLine["status"], string> = {
  active: "Active",
  pending: "En attente",
  overduite: "À renouveler",
};

const creditStatusStyles: Record<CreditLine["status"], string> = {
  active: "bg-green-100 text-green-700",
  pending: "bg-amber-glow/20 text-amber-700",
  overduite: "bg-red-100 text-red-700",
};

const eur = (n: number) =>
  `${n >= 0 ? "+" : "−"}${Math.abs(n).toLocaleString("fr-FR").replace(",", " ")} €`;

function Sparkline() {
  const bars = [40, 55, 48, 70, 62, 85, 78, 95, 88, 110, 100, 130];
  return (
    <div className="flex items-end gap-1 h-24" aria-hidden="true">
      {bars.map((h, i) => (
        <div
          key={i}
          style={{ height: `${h}%` }}
          className={cn(
            "flex-1 rounded-sm",
            i % 3 === 0 ? "bg-amber-glow/70" : i % 3 === 1 ? "bg-amber-glow/40" : "bg-amber-glow/20"
          )}
        />
      ))}
    </div>
  );
}

export default function FinanceCashflowPage() {
  const t = useTranslations("financeCashflow");
  const locale = useLocale();

  const inflowTotal = entries.filter((e) => e.type === "inflow").reduce((s, e) => s + Math.abs(e.amount), 0);
  const outflowTotal = entries.filter((e) => e.type === "outflow").reduce((s, e) => s + Math.abs(e.amount), 0);
  const net = inflowTotal - outflowTotal;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <ModuleCover moduleKey="finance-cashflow" compact />
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-obsidian/10 pb-4">
          <div>
            <h1 className="font-modernera text-2xl font-bold text-walnut-shell">
              {t("title")}
            </h1>
            <p className="text-obsidian/60 text-sm">{t("description")}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" asChild>
              <Link href={`/${locale}/dashboard/finance-budget`}>
                <CalendarDays className="h-4 w-4" />
                Prévisions
              </Link>
            </Button>
            <Button className="bg-amber-glow text-walnut-shell hover:opacity-90" asChild>
              <Link href={`/${locale}/dashboard/finance-cashflow#credit-lines`}>
                <Landmark className="h-4 w-4" />
                Lignes de crédit
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <Card key={stat.label} className="border-obsidian/10">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className={cn("h-10 w-10 rounded-[8px] flex items-center justify-center flex-shrink-0", stat.bg, stat.color)}>
                    <stat.icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-obsidian/60">{stat.label}</p>
                    <p className="font-modernera text-lg font-bold text-walnut-shell mt-1">{stat.value}</p>
                    <p className={cn("text-xs mt-1", stat.trend === "up" ? "text-green-600" : "text-orange-600")}>
                      {stat.trend === "up" ? "↑" : "↓"} {stat.change}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Flux de trésorerie */}
          <Card className="border-obsidian/10 lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="font-modernera text-lg">Flux de trésorerie – 12 mois</CardTitle>
              <Button variant="ghost" size="sm">
                <RefreshCcw className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-[8px] border border-obsidian/10 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-obsidian/60">Entrées</p>
                    <ArrowUpRight className="h-4 w-4 text-green-600" />
                  </div>
                  <p className="font-modernera text-xl font-bold text-walnut-shell mt-2">{eur(inflowTotal)}</p>
                  <div className="mt-4">
                    <Sparkline />
                  </div>
                </div>
                <div className="rounded-[8px] border border-obsidian/10 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-obsidian/60">Sorties</p>
                    <ArrowDownRight className="h-4 w-4 text-orange-600" />
                  </div>
                  <p className="font-modernera text-xl font-bold text-walnut-shell mt-2">{eur(outflowTotal)}</p>
                  <div className="mt-4">
                    <Sparkline />
                  </div>
                </div>
              </div>
              <div className="mt-4 p-4 rounded-[8px] bg-amber-glow/10 border border-amber-glow/20 flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <ArrowLeftRight className="h-5 w-5 text-amber-glow" />
                  <p className="text-sm text-walnut-shell">Flux net du mois</p>
                </div>
                <p className="font-modernera text-lg font-bold text-walnut-shell">{eur(net)}</p>
              </div>
            </CardContent>
          </Card>

          {/* Flux détaillé */}
          <Card className="border-obsidian/10">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="font-modernera text-lg">Flux détaillés</CardTitle>
              <span className="text-xs text-obsidian/50">{entries.length} mouvements</span>
            </CardHeader>
            <CardContent className="p-0">
              <ul className="divide-y divide-obsidian/10 max-h-96 overflow-y-auto">
                {entries.map((e) => (
                  <li key={e.id} className="p-3 hover:bg-obsidian/5 transition-colors">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-walnut-shell truncate">{e.label}</p>
                        <p className="text-xs text-obsidian/50">{e.date} · {e.category} · {e.id}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className={cn("text-sm font-semibold", e.type === "inflow" ? "text-green-600" : "text-orange-600")}>
                          {eur(e.amount)}
                        </p>
                        <span className={cn("inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full", statusStyles[e.status])}>
                          {statusLabels[e.status]}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Lignes de crédit */}
          <Card id="credit-lines" className="border-obsidian/10 lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="font-modernera text-lg">Lignes de crédit</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link href={`/${locale}/dashboard/finance-budget`}>
                  <FileText className="h-4 w-4" />
                  Voir tout
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-obsidian/10 text-left text-xs text-obsidian/60">
                      <th className="p-3 font-medium">Banque</th>
                      <th className="p-3 font-medium">Type</th>
                      <th className="p-3 font-medium text-right">Plafond</th>
                      <th className="p-3 font-medium text-right">Engagé</th>
                      <th className="p-3 font-medium text-right">Disponible</th>
                      <th className="p-3 font-medium text-right">Taux</th>
                      <th className="p-3 font-medium">Échéance</th>
                      <th className="p-3 font-medium">Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {creditLines.map((c) => (
                      <tr key={c.id} className="border-b border-obsidian/10 last:border-0">
                        <td className="p-3 text-walnut-shell font-medium">{c.bank}</td>
                        <td className="p-3 text-obsidian/60">{c.type}</td>
                        <td className="p-3 text-right text-walnut-shell">{eur(c.limit)}</td>
                        <td className="p-3 text-right text-obsidian/70">{eur(c.drawn)}</td>
                        <td className="p-3 text-right text-walnut-shell">{eur(c.limit - c.drawn)}</td>
                        <td className="p-3 text-right text-obsidian/70">{c.rate}%</td>
                        <td className="p-3 text-obsidian/60">{c.maturity}</td>
                        <td className="p-3">
                          <span className={cn("inline-block text-[11px] px-2 py-1 rounded-full", creditStatusStyles[c.status])}>
                            {creditStatusLabels[c.status]}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Suivi d'engagement */}
          <div className="space-y-6">
            <Card className="border-obsidian/10">
              <CardHeader>
                <CardTitle className="font-modernera text-lg">Suivi d'engagement</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-obsidian/60">Crédits en cours</span>
                      <span className="font-medium text-walnut-shell">73%</span>
                    </div>
                    <div className="h-2 rounded-full bg-obsidian/10 overflow-hidden">
                      <div className="h-full w-[73%] rounded-full bg-amber-glow" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-obsidian/60">Lignes en attente</span>
                      <span className="font-medium text-walnut-shell">18%</span>
                    </div>
                    <div className="h-2 rounded-full bg-obsidian/10 overflow-hidden">
                      <div className="h-full w-[18%] rounded-full bg-blue-500/70" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-obsidian/60">À renouveler</span>
                      <span className="font-medium text-walnut-shell">9%</span>
                    </div>
                    <div className="h-2 rounded-full bg-obsidian/10 overflow-hidden">
                      <div className="h-full w-[9%] rounded-full bg-red-500/70" />
                    </div>
                  </div>
                  <div className="pt-3 border-t border-obsidian/10 flex items-center justify-between">
                    <span className="text-sm text-obsidian/60">Total engagé</span>
                    <span className="font-modernera font-bold text-walnut-shell">{eur(4500000)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-obsidian/10">
              <CardHeader>
                <CardTitle className="font-modernera text-lg">Points de vigilance</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-sm">
                  <li className="flex items-start gap-2 text-obsidian/70">
                    <CheckCircle2 className="h-4 w-4 text-amber-glow mt-0.5 flex-shrink-0" />
                    Échéance ligne de trésorerie (Banque Postale) le 31/12/2026
                  </li>
                  <li className="flex items-start gap-2 text-obsidian/70">
                    <CheckCircle2 className="h-4 w-4 text-amber-glow mt-0.5 flex-shrink-0" />
                    Financement projet (Investisseurs privés) à renouveler avant mars 2028
                  </li>
                  <li className="flex items-start gap-2 text-obsidian/70">
                    <CheckCircle2 className="h-4 w-4 text-amber-glow mt-0.5 flex-shrink-0" />
                    Dépendance de 32% des flux aux loyers immeubles de gestion
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <ModuleFeatureSuite moduleKey="finance-cashflow" />
    </DashboardLayout>
  );
}