"use client";

import { ModuleFeatureSuite } from "@/components/modules/ModuleFeatureSuite";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ModuleCover } from "@/components/modules/ModuleCover";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Plus, Search, FileText, CheckCircle2, AlertCircle, X, Eye, Trash2, RefreshCw, DollarSign, Calendar, Building
} from "lucide-react";
import { useParams } from "next/navigation";
import type { AcquisitionProject, AcquisitionStatus } from "@/types/acquisitions";

export default function LandAcquisitionPage() {
  const params = useParams();
  const locale = (params.locale as string) || "fr";

  const [acquisitions, setAcquisitions] = useState<AcquisitionProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedAcquisition, setSelectedAcquisition] = useState<AcquisitionProject | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // Form state
  const [newTitle, setNewTitle] = useState("");
  const [newReference, setNewReference] = useState("");
  const [newStatus, setNewStatus] = useState<AcquisitionStatus>("identification");
  const [newTargetPrice, setNewTargetPrice] = useState("");
  const [newSellerName, setNewSellerName] = useState("");
  const [newSellerContact, setNewSellerContact] = useState("");
  const [newNotaryName, setNewNotaryName] = useState("");
  const [newTargetDate, setNewTargetDate] = useState("");
  const [newNotes, setNewNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const loadAcquisitions = useCallback(async () => {
    try {
      setLoading(true);
      // Simulated robust mock initial acquisitions matching real estate pipeline
      setAcquisitions([
        {
          id: "acq-1",
          organization_id: "org-1",
          title: "Tènement Foncier République",
          reference: "ACQ-2026-001",
          status: "due_diligence",
          target_price: 3500000,
          offered_price: 3400000,
          agreed_price: 3450000,
          seller_name: "SCI Les Oliviers",
          seller_contact: "contact@oliviers-foncier.fr",
          notary_name: "Me Dubois (Étude notariale Paris 8)",
          target_date: "2026-06-30",
          notes: "Audit urbanistique en cours. Servitude de passage à lever.",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: "acq-2",
          organization_id: "org-1",
          title: "Ancien Entrepôt Industriel Nord",
          reference: "ACQ-2026-002",
          status: "compromise",
          target_price: 6200000,
          offered_price: 6000000,
          agreed_price: 6100000,
          seller_name: "Groupe Industriel Français",
          seller_contact: "immo@gif-france.com",
          notary_name: "Me Leroy (Lyon)",
          target_date: "2026-09-15",
          notes: "Compromis signé le 10 mars. Dépollution des sols à la charge du vendeur.",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: "acq-3",
          organization_id: "org-1",
          title: "Parcelles Vignes Sud",
          reference: "ACQ-2026-003",
          status: "identification",
          target_price: 1800000,
          seller_name: "Indivision Martin",
          seller_contact: "h.martin@outlook.fr",
          target_date: "2026-12-01",
          notes: "Premiers contacts pris avec les héritiers. Potentiel constructible R+3.",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAcquisitions();
  }, [loadAcquisitions]);

  const filteredAcquisitions = useMemo(() => {
    return acquisitions.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.seller_name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === "all" || item.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [acquisitions, searchQuery, statusFilter]);

  const stats = useMemo(() => {
    const total = acquisitions.length;
    const totalTarget = acquisitions.reduce((acc, curr) => acc + curr.target_price, 0);
    const inCompromise = acquisitions.filter((a) => a.status === "compromise" || a.status === "act_signed").length;
    return { total, totalTarget, inCompromise };
  }, [acquisitions]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newReference) {
      alert("Veuillez remplir les champs obligatoires");
      return;
    }

    setSaving(true);
    setTimeout(() => {
      const newItem: AcquisitionProject = {
        id: `acq-${Date.now()}`,
        organization_id: "org-1",
        title: newTitle,
        reference: newReference,
        status: newStatus,
        target_price: newTargetPrice ? parseFloat(newTargetPrice) : 0,
        seller_name: newSellerName || "Non spécifié",
        seller_contact: newSellerContact || "",
        notary_name: newNotaryName || "",
        target_date: newTargetDate || "",
        notes: newNotes || "",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      setAcquisitions([newItem, ...acquisitions]);
      setIsCreateOpen(false);
      setNewTitle("");
      setNewReference("");
      setNewTargetPrice("");
      setNewSellerName("");
      setNewSellerContact("");
      setNewNotaryName("");
      setNewTargetDate("");
      setNewNotes("");
      setSaving(false);
    }, 400);
  };

  const handleDelete = (id: string) => {
    if (!confirm("Voulez-vous supprimer ce dossier d'acquisition ?")) return;
    setAcquisitions(acquisitions.filter((a) => a.id !== id));
    if (selectedAcquisition?.id === id) {
      setIsDetailOpen(false);
      setSelectedAcquisition(null);
    }
  };

  const getStatusBadge = (status: AcquisitionStatus) => {
    switch (status) {
      case "act_signed":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "compromise":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "due_diligence":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "offre_emise":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "identification":
        return "bg-slate-100 text-slate-800 border-slate-200";
      case "abandoned":
        return "bg-rose-100 text-rose-800 border-rose-200";
      default:
        return "bg-slate-100 text-slate-800 border-slate-200";
    }
  };

  const getStatusLabel = (status: AcquisitionStatus) => {
    const labels: Record<AcquisitionStatus, string> = {
      identification: "Identification",
      due_diligence: "Due Diligence",
      offre_emise: "Offre Émise",
      compromise: "Compromis Signé",
      act_signed: "Acte Définitif",
      abandoned: "Abandonné"
    };
    return labels[status] || status;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <ModuleCover moduleKey="land-acquisition" compact />
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-blue-100 flex items-center justify-center text-blue-800 shadow-sm">
              <FileText className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-walnut-shell tracking-tight">Acquisition Foncière</h1>
                <span className="px-2.5 py-0.5 text-xs font-semibold bg-primary/10 text-primary rounded-full">
                  Module 02
                </span>
              </div>
              <p className="text-sm text-obsidian/60">
                Pilotage des négociations, due diligence, compromis et actes notariés.
              </p>
            </div>
          </div>
          <Button
            onClick={() => setIsCreateOpen(true)}
            className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm"
          >
            <Plus className="h-4 w-4" />
            Nouveau dossier d'acquisition
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="border-obsidian/10 shadow-sm bg-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-obsidian/60">Dossiers en cours</p>
                <h3 className="text-2xl font-bold text-walnut-shell mt-1">{stats.total}</h3>
              </div>
              <div className="h-10 w-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <FileText className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-obsidian/10 shadow-sm bg-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-obsidian/60">En Compromis ou Signé</p>
                <h3 className="text-2xl font-bold text-emerald-600 mt-1">{stats.inCompromise}</h3>
              </div>
              <div className="h-10 w-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-obsidian/10 shadow-sm bg-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-obsidian/60">Volume Cible Total</p>
                <h3 className="text-2xl font-bold text-walnut-shell mt-1">
                  {stats.totalTarget.toLocaleString("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 })}
                </h3>
              </div>
              <div className="h-10 w-10 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center">
                <DollarSign className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="border-obsidian/10 shadow-sm bg-white">
          <CardContent className="p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-obsidian/40" />
              <Input
                placeholder="Rechercher par titre, référence, vendeur..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 border-obsidian/20"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48 border-obsidian/20">
                <SelectValue placeholder="Filtrer par statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="identification">Identification</SelectItem>
                <SelectItem value="due_diligence">Due Diligence</SelectItem>
                <SelectItem value="offre_emise">Offre Émise</SelectItem>
                <SelectItem value="compromise">Compromis Signé</SelectItem>
                <SelectItem value="act_signed">Acte Définitif</SelectItem>
                <SelectItem value="abandoned">Abandonné</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Grid View */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <RefreshCw className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-3 text-sm text-obsidian/60">Chargement des dossiers d'acquisition...</span>
          </div>
        ) : filteredAcquisitions.length === 0 ? (
          <Card className="border-obsidian/10 bg-white py-16 text-center">
            <CardContent>
              <div className="h-16 w-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-semibold text-walnut-shell">Aucun dossier trouvé</h3>
              <p className="text-sm text-obsidian/60 mt-1 max-w-sm mx-auto">
                Commencez par ajouter un dossier d'acquisition foncière.
              </p>
              <Button onClick={() => setIsCreateOpen(true)} className="mt-4 gap-2 bg-primary text-primary-foreground">
                <Plus className="h-4 w-4" />
                Nouveau dossier
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAcquisitions.map((item) => (
              <Card
                key={item.id}
                className="border-obsidian/10 hover:border-primary/40 transition-all shadow-sm bg-white cursor-pointer flex flex-col justify-between"
                onClick={() => {
                  setSelectedAcquisition(item);
                  setIsDetailOpen(true);
                }}
              >
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-mono text-obsidian/50">{item.reference}</span>
                      <h3 className="font-bold text-walnut-shell text-lg mt-0.5">{item.title}</h3>
                    </div>
                    <span className={`px-2.5 py-1 text-xs font-medium rounded-full border ${getStatusBadge(item.status)}`}>
                      {getStatusLabel(item.status)}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2 text-sm text-obsidian/70">
                    <div className="flex items-center gap-2">
                      <Building className="h-4 w-4 text-obsidian/40" />
                      <span>Vendeur : <strong className="text-walnut-shell">{item.seller_name}</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-obsidian/40" />
                      <span>Objectif : {item.target_date || "Non défini"}</span>
                    </div>
                  </div>
                </div>

                <div className="px-5 py-3 bg-surface-muted border-t border-obsidian/10 flex items-center justify-between text-sm">
                  <span className="text-obsidian/60 font-medium">Prix Cible</span>
                  <span className="font-semibold text-walnut-shell">
                    {item.target_price.toLocaleString("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 })}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Create Modal */}
        {isCreateOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl border border-obsidian/10 w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="p-6 border-b border-obsidian/10 flex items-center justify-between bg-surface-muted/50">
                <div>
                  <h2 className="text-xl font-bold text-walnut-shell">Nouveau dossier d'acquisition</h2>
                  <p className="text-sm text-obsidian/60">Enregistrez un nouveau projet d'acquisition foncière</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setIsCreateOpen(false)} className="h-8 w-8 p-0">
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <form onSubmit={handleCreate} className="p-6 overflow-y-auto space-y-4 flex-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs font-semibold text-walnut-shell">Intitulé du projet *</Label>
                    <Input
                      placeholder="ex: Tènement République"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      required
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-semibold text-walnut-shell">Référence interne *</Label>
                    <Input
                      placeholder="ex: ACQ-2026-004"
                      value={newReference}
                      onChange={(e) => setNewReference(e.target.value)}
                      required
                      className="mt-1 font-mono text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs font-semibold text-walnut-shell">Statut initial</Label>
                    <Select value={newStatus} onValueChange={(val) => setNewStatus(val as AcquisitionStatus)}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="identification">Identification</SelectItem>
                        <SelectItem value="due_diligence">Due Diligence</SelectItem>
                        <SelectItem value="offre_emise">Offre Émise</SelectItem>
                        <SelectItem value="compromise">Compromis Signé</SelectItem>
                        <SelectItem value="act_signed">Acte Définitif</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs font-semibold text-walnut-shell">Prix cible (€)</Label>
                    <Input
                      type="number"
                      placeholder="ex: 2500000"
                      value={newTargetPrice}
                      onChange={(e) => setNewTargetPrice(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs font-semibold text-walnut-shell">Propriétaire / Vendeur</Label>
                    <Input
                      placeholder="ex: SCI Immobilière Paris"
                      value={newSellerName}
                      onChange={(e) => setNewSellerName(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-semibold text-walnut-shell">Contact Vendeur</Label>
                    <Input
                      placeholder="ex: contact@vendeur.fr"
                      value={newSellerContact}
                      onChange={(e) => setNewSellerContact(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs font-semibold text-walnut-shell">Notaire en charge</Label>
                    <Input
                      placeholder="ex: Me Dubois"
                      value={newNotaryName}
                      onChange={(e) => setNewNotaryName(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-semibold text-walnut-shell">Date cible signature</Label>
                    <Input
                      type="date"
                      value={newTargetDate}
                      onChange={(e) => setNewTargetDate(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-xs font-semibold text-walnut-shell">Notes & Observations</Label>
                  <Textarea
                    placeholder="Points de vigilance, conditions suspensives..."
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    className="mt-1"
                    rows={3}
                  />
                </div>

                <div className="pt-4 border-t border-obsidian/10 flex items-center justify-end gap-3">
                  <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)} disabled={saving}>
                    Annuler
                  </Button>
                  <Button type="submit" disabled={saving} className="bg-primary text-primary-foreground gap-2">
                    {saving && <RefreshCw className="h-4 w-4 animate-spin" />}
                    Enregistrer le dossier
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Detail Modal */}
        {isDetailOpen && selectedAcquisition && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl border border-obsidian/10 w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="p-6 border-b border-obsidian/10 flex items-center justify-between bg-surface-muted/50">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-bold text-walnut-shell">{selectedAcquisition.title}</h2>
                      <span className={`px-2.5 py-0.5 text-xs font-medium rounded-full border ${getStatusBadge(selectedAcquisition.status)}`}>
                        {getStatusLabel(selectedAcquisition.status)}
                      </span>
                    </div>
                    <p className="text-xs font-mono text-obsidian/60 mt-0.5">{selectedAcquisition.reference}</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setIsDetailOpen(false)} className="h-8 w-8 p-0">
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <div className="p-6 overflow-y-auto space-y-6 flex-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Card className="border-obsidian/10 bg-surface-muted/50">
                    <CardContent className="p-4 space-y-2">
                      <span className="text-xs font-bold text-obsidian/60 uppercase tracking-wider">Vendeur & Contact</span>
                      <p className="font-semibold text-walnut-shell">{selectedAcquisition.seller_name}</p>
                      <p className="text-sm text-obsidian/70">{selectedAcquisition.seller_contact || "Aucun contact renseigné"}</p>
                    </CardContent>
                  </Card>
                  <Card className="border-obsidian/10 bg-surface-muted/50">
                    <CardContent className="p-4 space-y-2">
                      <span className="text-xs font-bold text-obsidian/60 uppercase tracking-wider">Notaire & Échéance</span>
                      <p className="font-semibold text-walnut-shell">{selectedAcquisition.notary_name || "Non assigné"}</p>
                      <p className="text-sm text-obsidian/70">Objectif : {selectedAcquisition.target_date || "Non défini"}</p>
                    </CardContent>
                  </Card>
                </div>

                <Card className="border-obsidian/10">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Volet Financier</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-3 gap-4 text-sm">
                    <div className="p-3 bg-surface-muted rounded-lg">
                      <span className="text-xs text-obsidian/60">Prix Cible</span>
                      <p className="text-lg font-bold text-walnut-shell mt-0.5">
                        {selectedAcquisition.target_price.toLocaleString("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 })}
                      </p>
                    </div>
                    <div className="p-3 bg-surface-muted rounded-lg">
                      <span className="text-xs text-obsidian/60">Offre Émise</span>
                      <p className="text-lg font-bold text-walnut-shell mt-0.5">
                        {selectedAcquisition.offered_price
                          ? selectedAcquisition.offered_price.toLocaleString("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 })
                          : "—"}
                      </p>
                    </div>
                    <div className="p-3 bg-surface-muted rounded-lg">
                      <span className="text-xs text-obsidian/60">Prix Convenu</span>
                      <p className="text-lg font-bold text-emerald-600 mt-0.5">
                        {selectedAcquisition.agreed_price
                          ? selectedAcquisition.agreed_price.toLocaleString("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 })
                          : "—"}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {selectedAcquisition.notes && (
                  <Card className="border-obsidian/10">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Notes & Suivi des Négociations</CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm text-obsidian/70">
                      {selectedAcquisition.notes}
                    </CardContent>
                  </Card>
                )}
              </div>

              <div className="p-4 border-t border-obsidian/10 bg-surface-muted/50 flex items-center justify-between">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDelete(selectedAcquisition.id)}
                  className="gap-2"
                >
                  <Trash2 className="h-4 w-4" />
                  Supprimer
                </Button>
                <Button onClick={() => setIsDetailOpen(false)} className="bg-primary text-primary-foreground">
                  Fermer
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
      <ModuleFeatureSuite moduleKey="land-acquisition" />
    </DashboardLayout>
  );
}
