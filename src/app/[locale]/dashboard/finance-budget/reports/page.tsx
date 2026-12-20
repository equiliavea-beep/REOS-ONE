"use client";

import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, FileText, PieChart, TrendingUp, BarChart2 } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function FinanceReportsPage() {
  const params = useParams();
  const locale = params.locale || "fr";

  const reports = [
    { title: "Rapport de trésorerie consolidé", date: "Décembre 2026", type: "PDF", size: "2.4 Mo" },
    { title: "Analyse des écarts budgétaires", date: "Q3 2026", type: "Excel", size: "1.1 Mo" },
    { title: "Bilan financier prévisionnel 2027", date: "Annuel", type: "PDF", size: "4.8 Mo" },
    { title: "État des encaissements par promoteur", date: "Novembre 2026", type: "Excel", size: "850 Ko" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href={`/${locale}/dashboard/finance-budget`}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour
              </Link>
            </Button>
            <div>
              <h1 className="font-modernera text-2xl font-bold text-walnut-shell">
                Rapports Financiers & Analytiques
              </h1>
              <p className="text-obsidian/60 text-sm">Consultez et téléchargez les rapports détaillés de vos projets</p>
            </div>
          </div>
          <Button className="gap-2">
            <Download className="h-4 w-4" />
            Exporter tous les rapports
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-obsidian/10">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-obsidian/75">Rentabilité Moyenne</CardTitle>
              <TrendingUp className="h-5 w-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-walnut-shell">+18.4%</div>
              <p className="text-xs text-obsidian/50 mt-1">Par rapport aux objectifs initiaux</p>
            </CardContent>
          </Card>

          <Card className="border-obsidian/10">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-obsidian/75">Engagements Actifs</CardTitle>
              <PieChart className="h-5 w-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-walnut-shell">12.8 M€</div>
              <p className="text-xs text-obsidian/50 mt-1">Sur 15 M€ de budget global validé</p>
            </CardContent>
          </Card>

          <Card className="border-obsidian/10">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-obsidian/75">Variance Trésorerie</CardTitle>
              <BarChart2 className="h-5 w-5 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-walnut-shell">-2.1%</div>
              <p className="text-xs text-obsidian/50 mt-1">Écart maîtrisé vs prévisionnel</p>
            </CardContent>
          </Card>
        </div>

        <Card className="border-obsidian/10">
          <CardHeader>
            <CardTitle className="font-modernera text-lg">Rapports disponibles</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {reports.map((report, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 rounded-[8px] bg-obsidian/5 hover:bg-obsidian/10 transition-colors">
                  <div className="flex items-center gap-3">
                    <FileText className="h-8 w-8 text-amber-glow" />
                    <div>
                      <p className="text-sm font-semibold text-walnut-shell">{report.title}</p>
                      <p className="text-xs text-obsidian/50">{report.date} • {report.size}</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="gap-2">
                    <Download className="h-4 w-4" />
                    Télécharger {report.type}
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
