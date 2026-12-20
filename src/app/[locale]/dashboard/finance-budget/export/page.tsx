"use client";

import React, { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, FileSpreadsheet, FileText, Check } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function FinanceExportPage() {
  const params = useParams();
  const locale = params.locale || "fr";

  const [exporting, setExporting] = useState(false);

  const handleExport = (format: string) => {
    setExporting(true);
    setTimeout(() => {
      setExporting(false);
      alert(`Export ${format} lancé !`);
    }, 1500);
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href={`/${locale}/dashboard/finance-budget`}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Link>
          </Button>
          <div>
            <h1 className="font-modernera text-2xl font-bold text-walnut-shell">
              Exporter les données financières
            </h1>
            <p className="text-obsidian/60 text-sm">Générez des extraits de données pour vos outils de comptabilité</p>
          </div>
        </div>

        <Card className="border-obsidian/10">
          <CardHeader>
            <CardTitle className="font-modernera text-lg">Format d'exportation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              variant="outline"
              className="w-full h-16 justify-start gap-4"
              onClick={() => handleExport("Excel")}
            >
              <FileSpreadsheet className="h-8 w-8 text-green-600" />
              <div className="text-left">
                <p className="font-semibold">Format Excel (.xlsx)</p>
                <p className="text-xs text-obsidian/50">Idéal pour les analyses croisées et tableaux pivots</p>
              </div>
              {exporting && <Check className="ml-auto h-5 w-5 text-green-600" />}
            </Button>

            <Button
              variant="outline"
              className="w-full h-16 justify-start gap-4"
              onClick={() => handleExport("CSV")}
            >
              <FileText className="h-8 w-8 text-blue-600" />
              <div className="text-left">
                <p className="font-semibold">Format CSV (.csv)</p>
                <p className="text-xs text-obsidian/50">Format brut pour import logiciel comptable</p>
              </div>
              {exporting && <Check className="ml-auto h-5 w-5 text-green-600" />}
            </Button>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
