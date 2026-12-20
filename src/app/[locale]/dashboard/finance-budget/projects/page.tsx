"use client";

import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Building2, Clock, CheckCircle } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function FinanceProjectsPage() {
  const params = useParams();
  const locale = params.locale || "fr";

  const projects = [
    { name: "Résidence Les Jardins", budget: "4.2 M€", progress: 75, status: "En cours" },
    { name: "Bureaux Atlantis", budget: "8.5 M€", progress: 45, status: "En cours" },
    { name: "Centre Commercial Ouest", budget: "2.1 M€", progress: 95, status: "Terminé" },
    { name: "Lotissement Horizon", budget: "1.8 M€", progress: 10, status: "Planification" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href={`/${locale}/dashboard/finance-budget`}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Link>
          </Button>
          <div>
            <h1 className="font-modernera text-2xl font-bold text-walnut-shell">
              Suivi budgétaire des projets
            </h1>
            <p className="text-obsidian/60 text-sm">Vue consolidée de l'avancement financier de vos projets immobiliers</p>
          </div>
        </div>

        <div className="grid gap-4">
          {projects.map((project, idx) => (
            <Card key={idx} className="border-obsidian/10">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-[8px] bg-blue-100 flex items-center justify-center text-blue-600">
                      <Building2 className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="font-semibold text-walnut-shell">{project.name}</p>
                      <p className="text-sm text-obsidian/60">{project.budget}</p>
                    </div>
                  </div>

                  <div className="flex-1 max-w-sm">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-obsidian/60">Avancement</span>
                      <span className="font-medium text-walnut-shell">{project.progress}%</span>
                    </div>
                    <div className="h-2 bg-obsidian/10 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-glow" style={{ width: `${project.progress}%` }} />
                    </div>
                  </div>

                  <div className={cn(
                    "px-3 py-1 text-sm font-medium rounded-full",
                    project.status === "Terminé" ? "bg-green-100 text-green-700" :
                    project.status === "En cours" ? "bg-blue-100 text-blue-700" :
                    "bg-obsidian/10 text-obsidian/70"
                  )}>
                    {project.status}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}

function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}
