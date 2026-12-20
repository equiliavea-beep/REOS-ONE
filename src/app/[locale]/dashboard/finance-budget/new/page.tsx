"use client";

import React, { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, DollarSign, Calendar, FileText, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function NewBudgetPage() {
  const t = useTranslations("finance");
  const params = useParams();
  const locale = params.locale || "fr";

  const [formData, setFormData] = useState({
    title: "",
    projectName: "",
    totalBudget: "",
    startDate: "",
    endDate: "",
    category: "construction",
    description: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href={`/${locale}/dashboard/finance-budget`}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Link>
          </Button>
          <div>
            <h1 className="font-modernera text-2xl font-bold text-walnut-shell">
              Créer un nouveau budget
            </h1>
            <p className="text-obsidian/60 text-sm">Définissez les enveloppes budgétaires pour un projet immobilier</p>
          </div>
        </div>

        {submitted ? (
          <Card className="border-obsidian/10 bg-green-50/50">
            <CardContent className="p-8 text-center space-y-4">
              <CheckCircle2 className="h-12 w-12 text-green-600 mx-auto" />
              <h2 className="text-xl font-bold text-walnut-shell">Budget créé avec succès !</h2>
              <p className="text-obsidian/60 text-sm">Le nouveau budget a bien été enregistré dans le système.</p>
              <Button asChild className="mt-4">
                <Link href={`/${locale}/dashboard/finance-budget`}>Retour au tableau de bord financier</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-obsidian/10">
            <CardHeader>
              <CardTitle className="font-modernera text-lg">Informations du budget</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-walnut-shell mb-1">Intitulé du budget</label>
                  <input
                    type="text"
                    required
                    placeholder="ex: Résidence Les Jardins - Phase 1"
                    className="w-full px-3 py-2 border border-obsidian/20 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-glow"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-walnut-shell mb-1">Montant total (€)</label>
                    <input
                      type="number"
                      required
                      placeholder="1500000"
                      className="w-full px-3 py-2 border border-obsidian/20 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-glow"
                      value={formData.totalBudget}
                      onChange={(e) => setFormData({ ...formData, totalBudget: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-walnut-shell mb-1">Catégorie</label>
                    <select
                      className="w-full px-3 py-2 border border-obsidian/20 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-glow bg-white"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    >
                      <option value="construction">Construction & Gros Œuvre</option>
                      <option value="vrd">VRD & Aménagements Extérieurs</option>
                      <option value="studies">Études & Honoraires</option>
                      <option value="marketing">Commercialisation & Frais</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-walnut-shell mb-1">Date de début</label>
                    <input
                      type="date"
                      required
                      className="w-full px-3 py-2 border border-obsidian/20 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-glow bg-white"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-walnut-shell mb-1">Date de fin prévisionnelle</label>
                    <input
                      type="date"
                      required
                      className="w-full px-3 py-2 border border-obsidian/20 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-glow bg-white"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-walnut-shell mb-1">Description / Notes</label>
                  <textarea
                    rows={4}
                    placeholder="Détails des postes de dépenses..."
                    className="w-full px-3 py-2 border border-obsidian/20 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-glow"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button variant="outline" asChild>
                    <Link href={`/${locale}/dashboard/finance-budget`}>Annuler</Link>
                  </Button>
                  <Button type="submit">Enregistrer le budget</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
