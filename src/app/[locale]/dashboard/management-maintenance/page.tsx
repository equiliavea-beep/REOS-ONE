"use client";

import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Wrench } from "lucide-react";
import { useParams } from "next/navigation";
import Link from "next/link";

export default function ManagementMaintenancePage() {
  const params = useParams();
  const locale = params.locale || "fr";

  const items = [{"name":"Maintenance & Interventions - Élément 1","value":"Valeur 1","status":"Planification"},{"name":"Maintenance & Interventions - Élément 2","value":"Valeur 2","status":"En cours"},{"name":"Maintenance & Interventions - Élément 3","value":"Valeur 3","status":"Terminé"},{"name":"Maintenance & Interventions - Élément 4","value":"Valeur 4","status":"Validé"}];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href={"/" + locale + "/dashboard/management-maintenance"}>
              <span className="mr-2">←</span> Retour
            </Link>
          </Button>
          <div>
            <h1 className="font-modernera text-2xl font-bold text-walnut-shell">
              Maintenance & Interventions
            </h1>
            <p className="text-obsidian/60 text-sm">Tickets, interventions, contrats de maintenance</p>
          </div>
        </div>

        <div className="grid gap-4">
          {items.map((item, idx) => (
            <Card key={idx} className="border-obsidian/10">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-[8px] bg-blue-100 flex items-center justify-center text-blue-600">
                      <Wrench className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="font-semibold text-walnut-shell">{item.name}</p>
                      <p className="text-sm text-obsidian/60">{item.value}</p>
                    </div>
                  </div>

                  <div className="flex-1 max-w-sm">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-obsidian/60">Intervention</span>
                      <span className="font-medium text-walnut-shell">{item.status}</span>
                    </div>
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
