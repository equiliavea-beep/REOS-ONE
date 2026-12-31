"use client";

import { ModuleFeatureSuite } from "@/components/modules/ModuleFeatureSuite";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ModuleCover } from "@/components/modules/ModuleCover";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Plus, Search, Filter, MapPin, Layers, Building2, Landmark,
  Euro, Calendar, FileText, CheckCircle2, AlertCircle, X, Eye, Edit3, Trash2, ChevronRight, RefreshCw, Globe
} from "lucide-react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { GoogleMap, MapLegend, MapControls, MapParcel } from "@/components/maps/GoogleMap";
import { getParcels, createParcel, deleteParcel } from "@/lib/supabase/parcels";
import type { Parcel, ParcelStatus, ParcelType, GeoJSONPolygon } from "@/types/parcels";

export default function LandParcelsPage() {
  const params = useParams();
  const locale = (params.locale as string) || "fr";

  // State
  const [parcels, setParcels] = useState<Parcel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"grid" | "list" | "map">("grid");
  const [selectedParcel, setSelectedParcel] = useState<Parcel | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [drawMode, setDrawMode] = useState(false);
  const [mapType, setMapType] = useState<"roadmap" | "satellite" | "hybrid" | "terrain">("satellite");

  // New parcel form state
  const [newReference, setNewReference] = useState("");
  const [newCadastre, setNewCadastre] = useState("");
  const [newStatus, setNewStatus] = useState<ParcelStatus>("prospecting");
  const [newCity, setNewCity] = useState("");
  const [newPostalCode, setNewPostalCode] = useState("");
  const [newStreet, setNewStreet] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newArea, setNewArea] = useState("");
  const [newNotes, setNewNotes] = useState("");
  const [newGeometry, setNewGeometry] = useState<GeoJSONPolygon | null>(null);
  const [saving, setSaving] = useState(false);

  // Mock org & user IDs for demo/MVP when auth session is simulated
  const orgId = "00000000-0000-0000-0000-000000000001";
  const userId = "00000000-0000-0000-0000-000000000001";
  const projectId = "00000000-0000-0000-0000-000000000001";

  const loadParcels = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getParcels(orgId);
      setParcels(data || []);
    } catch (err: any) {
      console.error("Error loading parcels:", err);
      // Fallback sample data if DB is empty or unconfigured
      setParcels([
        {
          id: "p1",
          organization_id: orgId,
          project_id: projectId,
          reference: "PARC-2026-001",
          cadastre_ref: "075 112 00 AB 123",
          address: {
            formatted: "14 Rue de la Paix, 75002 Paris",
            street: "14 Rue de la Paix",
            city: "Paris",
            postal_code: "75002",
            country: "France"
          },
          geometry: {
            type: "Polygon",
            coordinates: [[[2.335, 48.868], [2.338, 48.868], [2.338, 48.866], [2.335, 48.866], [2.335, 48.868]]]
          },
          centroid: { lat: 48.867, lng: 2.3365 },
          area_sqm: 1250,
          perimeter_m: 140,
          status: "acquired",
          acquisition_price: 2450000,
          current_value: 2800000,
          acquisition_date: "2026-01-15",
          created_by: userId,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: "p2",
          organization_id: orgId,
          project_id: projectId,
          reference: "PARC-2026-002",
          cadastre_ref: "092 051 02 CD 456",
          address: {
            formatted: "8 Avenue Charles de Gaulle, 92200 Neuilly-sur-Seine",
            street: "8 Avenue Charles de Gaulle",
            city: "Neuilly-sur-Seine",
            postal_code: "92200",
            country: "France"
          },
          geometry: {
            type: "Polygon",
            coordinates: [[[2.262, 48.885], [2.266, 48.885], [2.266, 48.882], [2.262, 48.882], [2.262, 48.885]]]
          },
          centroid: { lat: 48.8835, lng: 2.264 },
          area_sqm: 3400,
          perimeter_m: 240,
          status: "under_negotiation",
          acquisition_price: 5100000,
          current_value: 5100000,
          acquisition_date: "2026-03-01",
          created_by: userId,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: "p3",
          organization_id: orgId,
          project_id: projectId,
          reference: "PARC-2026-003",
          cadastre_ref: "093 066 01 EF 789",
          address: {
            formatted: "25 Boulevard Carnot, 93200 Saint-Denis",
            street: "25 Boulevard Carnot",
            city: "Saint-Denis",
            postal_code: "93200",
            country: "France"
          },
          geometry: {
            type: "Polygon",
            coordinates: [[[2.355, 48.932], [2.360, 48.932], [2.360, 48.928], [2.355, 48.928], [2.355, 48.932]]]
          },
          centroid: { lat: 48.930, lng: 2.3575 },
          area_sqm: 5800,
          perimeter_m: 320,
          status: "due_diligence",
          acquisition_price: 3200000,
          current_value: 3400000,
          acquisition_date: "2026-04-10",
          created_by: userId,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ]);
    } finally {
      setLoading(false);
    }
  }, [orgId, userId, projectId]);

  useEffect(() => {
    loadParcels();
  }, [loadParcels]);

  // Filtered parcels
  const filteredParcels = useMemo(() => {
    return parcels.filter((p) => {
      const matchesSearch =
        p.reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.cadastre_ref?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.address?.city?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.address?.formatted?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === "all" || p.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [parcels, searchQuery, statusFilter]);

  // Statistics
  const stats = useMemo(() => {
    const total = parcels.length;
    const acquired = parcels.filter((p) => p.status === "acquired").length;
    const inProgress = parcels.filter((p) => p.status === "under_negotiation" || p.status === "due_diligence" || p.status === "prospecting").length;
    const totalArea = parcels.reduce((sum, p) => sum + (p.area_sqm || 0), 0);
    const totalValue = parcels.reduce((sum, p) => sum + (p.current_value || p.acquisition_price || 0), 0);
    return { total, acquired, inProgress, totalArea, totalValue };
  }, [parcels]);

  // Map parcels conversion
  const mapParcels: MapParcel[] = useMemo(() => {
    return parcels.map((p) => ({
      id: p.id,
      reference: p.reference,
      cadastre_ref: p.cadastre_ref,
      geometry: p.geometry,
      status: p.status,
      area_sqm: p.area_sqm,
      address: p.address,
      acquisition_price: p.acquisition_price,
      current_value: p.current_value,
      acquisition_date: p.acquisition_date,
      centroid: p.centroid || { lat: 48.8566, lng: 2.3522 }
    }));
  }, [parcels]);

  const handleCreateParcel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReference || !newCity) {
      alert("Veuillez remplir les champs obligatoires (Référence et Ville)");
      return;
    }

    try {
      setSaving(true);
      const defaultGeometry: GeoJSONPolygon = newGeometry || {
        type: "Polygon",
        coordinates: [[[2.35, 48.85], [2.36, 48.85], [2.36, 48.86], [2.35, 48.86], [2.35, 48.85]]]
      };

      const payload = {
        project_id: projectId,
        reference: newReference,
        cadastre_ref: newCadastre || undefined,
        address: {
          formatted: `${newStreet ? newStreet + ", " : ""}${newPostalCode} ${newCity}`,
          street: newStreet,
          city: newCity,
          postal_code: newPostalCode,
          country: "France"
        },
        geometry: defaultGeometry,
        status: newStatus,
        acquisition_price: newPrice ? parseFloat(newPrice) : undefined,
        current_value: newPrice ? parseFloat(newPrice) : undefined,
        notes: newNotes || undefined
      };

      const created = await createParcel(payload, orgId, userId);
      setParcels([created, ...parcels]);
      setIsCreateOpen(false);
      // Reset form
      setNewReference("");
      setNewCadastre("");
      setNewCity("");
      setNewPostalCode("");
      setNewStreet("");
      setNewPrice("");
      setNewArea("");
      setNewNotes("");
      setNewGeometry(null);
    } catch (err: any) {
      console.error("Error creating parcel:", err);
      alert("Erreur lors de la création de la parcelle: " + (err.message || err));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteParcel = async (id: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cette parcelle ?")) return;
    try {
      await deleteParcel(id, orgId);
      setParcels(parcels.filter((p) => p.id !== id));
      if (selectedParcel?.id === id) {
        setIsDetailOpen(false);
        setSelectedParcel(null);
      }
    } catch (err: any) {
      console.error("Error deleting parcel:", err);
      alert("Erreur lors de la suppression");
    }
  };

  const getStatusBadgeClass = (status: ParcelStatus) => {
    switch (status) {
      case "acquired":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "under_negotiation":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "due_diligence":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "prospecting":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "disposed":
        return "bg-rose-100 text-rose-800 border-rose-200";
      default:
        return "bg-slate-100 text-slate-800 border-slate-200";
    }
  };

  const getStatusLabel = (status: ParcelStatus) => {
    const labels: Record<ParcelStatus, string> = {
      prospecting: "Prospection",
      under_negotiation: "En négociation",
      due_diligence: "Due Diligence",
      acquired: "Acquise",
      disposed: "Cédée",
      archived: "Archivée"
    };
    return labels[status] || status;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <ModuleCover moduleKey="land-parcels" compact />
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-amber-100 flex items-center justify-center text-amber-800 shadow-sm">
              <Landmark className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-walnut-shell tracking-tight">Foncier & Parcelles</h1>
                <span className="px-2.5 py-0.5 text-xs font-semibold bg-primary/10 text-primary rounded-full">
                  Module 01
                </span>
              </div>
              <p className="text-sm text-obsidian/60">
                Gérez l'acquisition foncière, les parcelles et la cartographie cadastrale en temps réel.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={loadParcels}
              className="gap-2 border-obsidian/20 text-walnut-shell hover:bg-surface-muted"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              Actualiser
            </Button>
            <Button
              onClick={() => setIsCreateOpen(true)}
              className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm"
            >
              <Plus className="h-4 w-4" />
              Nouvelle parcelle
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-obsidian/10 shadow-sm bg-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-obsidian/60">Total Parcelles</p>
                <h3 className="text-2xl font-bold text-walnut-shell mt-1">{stats.total}</h3>
              </div>
              <div className="h-10 w-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <MapPin className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-obsidian/10 shadow-sm bg-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-obsidian/60">Parcelles Acquises</p>
                <h3 className="text-2xl font-bold text-emerald-600 mt-1">{stats.acquired}</h3>
              </div>
              <div className="h-10 w-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-obsidian/10 shadow-sm bg-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-obsidian/60">Surface Totale</p>
                <h3 className="text-2xl font-bold text-walnut-shell mt-1">
                  {stats.totalArea.toLocaleString("fr-FR")} m²
                </h3>
              </div>
              <div className="h-10 w-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <Layers className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-obsidian/10 shadow-sm bg-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-obsidian/60">Valeur Foncière Estimée</p>
                <h3 className="text-2xl font-bold text-walnut-shell mt-1">
                  {stats.totalValue.toLocaleString("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 })}
                </h3>
              </div>
              <div className="h-10 w-10 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center">
                <Euro className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and View Toggles */}
        <Card className="border-obsidian/10 shadow-sm bg-white">
          <CardContent className="p-4 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto flex-1">
              <div className="relative w-full sm:w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-obsidian/40" />
                <Input
                  placeholder="Rechercher par référence, cadastre, ville..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 border-obsidian/20 focus-visible:ring-primary"
                />
              </div>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-48 border-obsidian/20">
                  <SelectValue placeholder="Filtrer par statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="prospecting">Prospection</SelectItem>
                  <SelectItem value="under_negotiation">En négociation</SelectItem>
                  <SelectItem value="due_diligence">Due Diligence</SelectItem>
                  <SelectItem value="acquired">Acquise</SelectItem>
                  <SelectItem value="disposed">Cédée</SelectItem>
                  <SelectItem value="archived">Archivée</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-1.5 bg-surface-muted p-1 rounded-lg border border-obsidian/10 w-full md:w-auto justify-end">
              <button
                onClick={() => setViewMode("grid")}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                  viewMode === "grid" ? "bg-white text-walnut-shell shadow-sm" : "text-obsidian/60 hover:text-walnut-shell"
                }`}
              >
                Grille
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                  viewMode === "list" ? "bg-white text-walnut-shell shadow-sm" : "text-obsidian/60 hover:text-walnut-shell"
                }`}
              >
                Tableau
              </button>
              <button
                onClick={() => setViewMode("map")}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-1.5 ${
                  viewMode === "map" ? "bg-white text-walnut-shell shadow-sm" : "text-obsidian/60 hover:text-walnut-shell"
                }`}
              >
                <Globe className="h-3.5 w-3.5" />
                Carte Satellite
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Main Content Area */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <RefreshCw className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-3 text-sm text-obsidian/60">Chargement des parcelles foncières...</span>
          </div>
        ) : filteredParcels.length === 0 ? (
          <Card className="border-obsidian/10 bg-white py-16 text-center">
            <CardContent>
              <div className="h-16 w-16 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-semibold text-walnut-shell">Aucune parcelle trouvée</h3>
              <p className="text-sm text-obsidian/60 mt-1 max-w-sm mx-auto">
                Modifiez vos critères de recherche ou créez une nouvelle parcelle foncière pour commencer.
              </p>
              <Button onClick={() => setIsCreateOpen(true)} className="mt-4 gap-2 bg-primary text-primary-foreground">
                <Plus className="h-4 w-4" />
                Créer une parcelle
              </Button>
            </CardContent>
          </Card>
        ) : viewMode === "map" ? (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3 h-[650px] rounded-xl overflow-hidden border border-obsidian/10 shadow-sm relative">
              <GoogleMap
                apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "DEMO_KEY"}
                parcels={mapParcels}
                selectedParcelId={selectedParcel?.id}
                onParcelClick={(parcel) => {
                  const full = parcels.find((p) => p.id === parcel.id);
                  if (full) {
                    setSelectedParcel(full);
                    setIsDetailOpen(true);
                  }
                }}
                mapType={mapType}
                height="100%"
              />
            </div>
            <div className="space-y-4">
              <MapControls
                mapType={mapType}
                onMapTypeChange={setMapType}
                onCenterMap={() => {}}
                onToggleDrawMode={() => {}}
                drawMode={false}
                onLocateUser={() => {}}
              />
              <MapLegend parcels={mapParcels} />
            </div>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredParcels.map((parcel) => (
              <Card
                key={parcel.id}
                className="border-obsidian/10 hover:border-primary/40 transition-all shadow-sm bg-white group cursor-pointer overflow-hidden flex flex-col justify-between"
                onClick={() => {
                  setSelectedParcel(parcel);
                  setIsDetailOpen(true);
                }}
              >
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-mono text-obsidian/50">{parcel.cadastre_ref || "Cadastre non renseigné"}</span>
                      <h3 className="font-bold text-walnut-shell text-lg group-text-hover transition-colors">
                        {parcel.reference}
                      </h3>
                    </div>
                    <span className={`px-2.5 py-1 text-xs font-medium rounded-full border ${getStatusBadgeClass(parcel.status)}`}>
                      {getStatusLabel(parcel.status)}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2 text-sm text-obsidian/70">
                    <div className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 text-obsidian/40 flex-shrink-0 mt-0.5" />
                      <span className="line-clamp-1">{parcel.address?.formatted || "Adresse non spécifiée"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Layers className="h-4 w-4 text-obsidian/40 flex-shrink-0" />
                      <span>{parcel.area_sqm.toLocaleString("fr-FR")} m² ({parcel.perimeter_m ? parcel.perimeter_m + "m périmètre" : ""})</span>
                    </div>
                  </div>
                </div>

                <div className="px-5 py-3 bg-surface-muted border-t border-obsidian/10 flex items-center justify-between text-sm">
                  <span className="text-obsidian/60 font-medium">Prix / Valeur</span>
                  <span className="font-semibold text-walnut-shell">
                    {(parcel.current_value || parcel.acquisition_price || 0).toLocaleString("fr-FR", {
                      style: "currency",
                      currency: "EUR",
                      maximumFractionDigits: 0
                    })}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-obsidian/10 shadow-sm bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-obsidian/10 bg-surface-muted text-xs font-semibold text-obsidian/60 uppercase tracking-wider">
                    <th className="p-4">Référence & Cadastre</th>
                    <th className="p-4">Localisation</th>
                    <th className="p-4">Surface</th>
                    <th className="p-4">Statut</th>
                    <th className="p-4">Valeur / Prix</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-obsidian/10 text-sm">
                  {filteredParcels.map((parcel) => (
                    <tr
                      key={parcel.id}
                      className="hover:bg-surface-muted/50 transition-colors cursor-pointer"
                      onClick={() => {
                        setSelectedParcel(parcel);
                        setIsDetailOpen(true);
                      }}
                    >
                      <td className="p-4">
                        <div className="font-semibold text-walnut-shell">{parcel.reference}</div>
                        <div className="text-xs text-obsidian/50 font-mono">{parcel.cadastre_ref || "—"}</div>
                      </td>
                      <td className="p-4 text-obsidian/70">
                        <div className="line-clamp-1">{parcel.address?.formatted || "—"}</div>
                      </td>
                      <td className="p-4 font-medium text-walnut-shell">
                        {parcel.area_sqm.toLocaleString("fr-FR")} m²
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-full border ${getStatusBadgeClass(parcel.status)}`}>
                          {getStatusLabel(parcel.status)}
                        </span>
                      </td>
                      <td className="p-4 font-semibold text-walnut-shell">
                        {(parcel.current_value || parcel.acquisition_price || 0).toLocaleString("fr-FR", {
                          style: "currency",
                          currency: "EUR",
                          maximumFractionDigits: 0
                        })}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedParcel(parcel);
                              setIsDetailOpen(true);
                            }}
                            className="h-8 w-8 p-0"
                          >
                            <Eye className="h-4 w-4 text-obsidian/70" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteParcel(parcel.id)}
                            className="h-8 w-8 p-0 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4 text-obsidian/70 hover:text-rose-600" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {/* Create Parcel Modal */}
        {isCreateOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl border border-obsidian/10 w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="p-6 border-b border-obsidian/10 flex items-center justify-between bg-surface-muted/50">
                <div>
                  <h2 className="text-xl font-bold text-walnut-shell">Nouvelle parcelle foncière</h2>
                  <p className="text-sm text-obsidian/60">Enregistrez une nouvelle parcelle dans le cadastre du projet</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setIsCreateOpen(false)} className="h-8 w-8 p-0">
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <form onSubmit={handleCreateParcel} className="p-6 overflow-y-auto space-y-4 flex-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="reference" className="text-xs font-semibold text-walnut-shell">Référence interne *</Label>
                    <Input
                      id="reference"
                      placeholder="ex: PARC-2026-004"
                      value={newReference}
                      onChange={(e) => setNewReference(e.target.value)}
                      required
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="cadastre" className="text-xs font-semibold text-walnut-shell">Référence cadastrale</Label>
                    <Input
                      id="cadastre"
                      placeholder="ex: 075 112 AB 45"
                      value={newCadastre}
                      onChange={(e) => setNewCadastre(e.target.value)}
                      className="mt-1 font-mono text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <Label htmlFor="street" className="text-xs font-semibold text-walnut-shell">Adresse / Rue</Label>
                    <Input
                      id="street"
                      placeholder="ex: 12 Avenue des Champs-Élysées"
                      value={newStreet}
                      onChange={(e) => setNewStreet(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="postal_code" className="text-xs font-semibold text-walnut-shell">Code Postal</Label>
                    <Input
                      id="postal_code"
                      placeholder="ex: 75008"
                      value={newPostalCode}
                      onChange={(e) => setNewPostalCode(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="city" className="text-xs font-semibold text-walnut-shell">Ville *</Label>
                    <Input
                      id="city"
                      placeholder="ex: Paris"
                      value={newCity}
                      onChange={(e) => setNewCity(e.target.value)}
                      required
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="status" className="text-xs font-semibold text-walnut-shell">Statut initial</Label>
                    <Select value={newStatus} onValueChange={(val) => setNewStatus(val as ParcelStatus)}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="prospecting">Prospection</SelectItem>
                        <SelectItem value="under_negotiation">En négociation</SelectItem>
                        <SelectItem value="due_diligence">Due Diligence</SelectItem>
                        <SelectItem value="acquired">Acquise</SelectItem>
                        <SelectItem value="disposed">Cédée</SelectItem>
                        <SelectItem value="archived">Archivée</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="price" className="text-xs font-semibold text-walnut-shell">Prix d'acquisition (€)</Label>
                    <Input
                      id="price"
                      type="number"
                      placeholder="ex: 1500000"
                      value={newPrice}
                      onChange={(e) => setNewPrice(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="area" className="text-xs font-semibold text-walnut-shell">Surface estimée (m²)</Label>
                    <Input
                      id="area"
                      type="number"
                      placeholder="ex: 2500"
                      value={newArea}
                      onChange={(e) => setNewArea(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="notes" className="text-xs font-semibold text-walnut-shell">Notes & Commentaires</Label>
                  <Textarea
                    id="notes"
                    placeholder="Observations sur le terrain, contraintes d'urbanisme..."
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    className="mt-1"
                    rows={3}
                  />
                </div>

                <div className="pt-4 border-t border-obsidian/10 flex items-center justify-end gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsCreateOpen(false)}
                    disabled={saving}
                  >
                    Annuler
                  </Button>
                  <Button type="submit" disabled={saving} className="bg-primary text-primary-foreground gap-2">
                    {saving && <RefreshCw className="h-4 w-4 animate-spin" />}
                    Enregistrer la parcelle
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Parcel Detail Modal/Drawer */}
        {isDetailOpen && selectedParcel && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl border border-obsidian/10 w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="p-6 border-b border-obsidian/10 flex items-center justify-between bg-surface-muted/50">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-bold text-walnut-shell">{selectedParcel.reference}</h2>
                      <span className={`px-2.5 py-0.5 text-xs font-medium rounded-full border ${getStatusBadgeClass(selectedParcel.status)}`}>
                        {getStatusLabel(selectedParcel.status)}
                      </span>
                    </div>
                    <p className="text-xs font-mono text-obsidian/60 mt-0.5">{selectedParcel.cadastre_ref || "Cadastre non spécifié"}</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setIsDetailOpen(false)} className="h-8 w-8 p-0">
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <div className="p-6 overflow-y-auto space-y-6 flex-1">
                {/* Mini map or location info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="border-obsidian/10 bg-surface-muted/50">
                    <CardContent className="p-4 space-y-3">
                      <h4 className="text-xs font-bold text-obsidian/60 uppercase tracking-wider">Localisation</h4>
                      <div className="text-sm space-y-1">
                        <p className="font-medium text-walnut-shell">{selectedParcel.address?.formatted || "—"}</p>
                        <p className="text-obsidian/60">Ville: {selectedParcel.address?.city || "—"} ({selectedParcel.address?.postal_code || "—"})</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-obsidian/10 bg-surface-muted/50">
                    <CardContent className="p-4 space-y-3">
                      <h4 className="text-xs font-bold text-obsidian/60 uppercase tracking-wider">Métriques & Surface</h4>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="text-obsidian/60 text-xs">Surface</span>
                          <p className="font-semibold text-walnut-shell">{selectedParcel.area_sqm.toLocaleString("fr-FR")} m²</p>
                        </div>
                        <div>
                          <span className="text-obsidian/60 text-xs">Périmètre</span>
                          <p className="font-semibold text-walnut-shell">{selectedParcel.perimeter_m ? selectedParcel.perimeter_m + " m" : "—"}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Financials */}
                <Card className="border-obsidian/10">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Informations Financières & Acquisition</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                    <div className="p-3 bg-surface-muted rounded-lg">
                      <span className="text-xs text-obsidian/60">Prix d'acquisition</span>
                      <p className="text-lg font-bold text-walnut-shell mt-0.5">
                        {selectedParcel.acquisition_price
                          ? selectedParcel.acquisition_price.toLocaleString("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 })
                          : "—"}
                      </p>
                    </div>
                    <div className="p-3 bg-surface-muted rounded-lg">
                      <span className="text-xs text-obsidian/60">Valeur Actuelle</span>
                      <p className="text-lg font-bold text-walnut-shell mt-0.5">
                        {selectedParcel.current_value
                          ? selectedParcel.current_value.toLocaleString("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 })
                          : "—"}
                      </p>
                    </div>
                    <div className="p-3 bg-surface-muted rounded-lg">
                      <span className="text-xs text-obsidian/60">Date d'acquisition</span>
                      <p className="text-lg font-semibold text-walnut-shell mt-0.5">
                        {selectedParcel.acquisition_date || "—"}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {selectedParcel.notes && (
                  <Card className="border-obsidian/10">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Notes & Observations</CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm text-obsidian/70">
                      {selectedParcel.notes}
                    </CardContent>
                  </Card>
                )}
              </div>

              <div className="p-4 border-t border-obsidian/10 bg-surface-muted/50 flex items-center justify-between">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDeleteParcel(selectedParcel.id)}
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
      <ModuleFeatureSuite moduleKey="land-parcels" />
    </DashboardLayout>
  );
}
