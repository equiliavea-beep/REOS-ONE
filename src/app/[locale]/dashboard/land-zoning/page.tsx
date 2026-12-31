"use client";

import { ModuleFeatureSuite } from "@/components/modules/ModuleFeatureSuite";

import { useState } from "react";
import { Shield, Plus, Search, Filter, AlertTriangle, FileText, CheckCircle, MapPin, Building } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ModuleCover } from "@/components/modules/ModuleCover";

export default function LandZoningPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");

  const [constraints, setConstraints] = useState([
    {
      id: "z-1",
      parcel_id: "PARC-7842",
      zone_type: "PLU (Zone U)",
      code: "UAbl",
      description: "Zone urbaine dense avec contraintes de hauteur (Max 15m) et emprise au sol de 60%.",
      restrictions: ["Hauteur max: 15m", "Emprise au sol: 60%", "Espaces verts obligatoires: 20%"],
      status: "Conforme",
    },
    {
      id: "z-2",
      parcel_id: "PARC-3921",
      zone_type: "Zone Agricole Protégée",
      code: "A",
      description: "Zone strictement protégée pour usage agricole. Interdiction de construire sauf bâtiment d'exploitation.",
      restrictions: ["Constructibilité très limitée", "Interdiction résidentiel", "Servitude de passage"],
      status: "Restriction critique",
    },
    {
      id: "z-3",
      parcel_id: "PARC-1049",
      zone_type: "Zone Industrielle & Logistique",
      code: "UI",
      description: "Permet les activités industrielles, entrepôts et bureaux administratifs associés.",
      restrictions: ["Rejet des eaux réglementé", "Bruit limité à 55dB la nuit"],
      status: "En cours d'étude",
    },
    {
      id: "z-4",
      parcel_id: "PARC-5580",
      zone_type: "Zone Naturelle & Forestière",
      code: "N",
      description: "Zone naturelle sensible à préserver. Aucune construction nouvelle autorisée.",
      restrictions: ["Non constructible", "Droit de préemption communal"],
      status: "Non constructible",
    }
  ]);

  const filteredConstraints = constraints.filter(item =>
    item.parcel_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.zone_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        <ModuleCover moduleKey="land-zoning" compact />
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white flex items-center gap-2">
              <Shield className="h-6 w-6 text-purple-600" />
              Zonage & Réglementation
            </h1>
            <p className="text-sm text-gray-500">
              Gestion du PLU, POS, servitudes et contraintes réglementaires par parcelle.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" className="gap-2">
              <FileText className="h-4 w-4" />
              Exporter les règles
            </Button>
            <Button className="gap-2 bg-purple-600 hover:bg-purple-700 text-white">
              <Plus className="h-4 w-4" />
              Ajouter une contrainte
            </Button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border shadow-sm">
            <div className="flex justify-between items-center">
              <span className="text-xs font-medium text-gray-500">Zones Analysées</span>
              <Building className="h-4 w-4 text-purple-500" />
            </div>
            <div className="text-2xl font-bold mt-2">24</div>
            <p className="text-xs text-green-600 mt-1">100% à jour avec le PLU</p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border shadow-sm">
            <div className="flex justify-between items-center">
              <span className="text-xs font-medium text-gray-500">Conformes</span>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </div>
            <div className="text-2xl font-bold mt-2">18</div>
            <p className="text-xs text-gray-500 mt-1">Prêts pour dépôt de permis</p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border shadow-sm">
            <div className="flex justify-between items-center">
              <span className="text-xs font-medium text-gray-500">Restrictions Critiques</span>
              <AlertTriangle className="h-4 w-4 text-amber-500" />
            </div>
            <div className="text-2xl font-bold mt-2">4</div>
            <p className="text-xs text-amber-600 mt-1">Nécessite dérogation</p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border shadow-sm">
            <div className="flex justify-between items-center">
              <span className="text-xs font-medium text-gray-500">Servitudes Actives</span>
              <Shield className="h-4 w-4 text-blue-500" />
            </div>
            <div className="text-2xl font-bold mt-2">6</div>
            <p className="text-xs text-blue-600 mt-1">Passage / Flux / Environnement</p>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white dark:bg-gray-800 p-4 rounded-xl border shadow-sm">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Rechercher par parcelle, zone ou code..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="h-4 w-4 text-gray-500" />
            <span className="text-sm text-gray-500">Filtre:</span>
            <select
              className="border rounded-md px-3 py-1.5 text-sm bg-white dark:bg-gray-700 dark:border-gray-600"
              value={selectedFilter}
              onChange={(e) => setSelectedFilter(e.target.value)}
            >
              <option value="all">Toutes les zones</option>
              <option value="conforme">Conforme</option>
              <option value="critique">Restriction critique</option>
              <option value="etude">En cours d'étude</option>
            </select>
          </div>
        </div>

        {/* Zoning Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredConstraints.map((item) => (
            <div key={item.id} className="bg-white dark:bg-gray-800 p-5 rounded-xl border shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-lg text-gray-900 dark:text-white">{item.zone_type}</span>
                    <span className="px-2 py-0.5 text-xs font-semibold bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300 rounded">
                      {item.code}
                    </span>
                  </div>
                  <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${
                    item.status === 'Conforme' ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300' :
                    item.status === 'Restriction critique' ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300' :
                    'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                  }`}>
                    {item.status}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-sm text-gray-500 mt-2">
                  <MapPin className="h-4 w-4 text-gray-400" />
                  <span>Parcelle liée: <strong className="text-gray-700 dark:text-gray-300">{item.parcel_id}</strong></span>
                </div>

                <p className="text-sm text-gray-600 dark:text-gray-300 mt-3">
                  {item.description}
                </p>

                <div className="mt-4">
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Restrictions & Paramètres:</span>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {item.restrictions.map((res, idx) => (
                      <span key={idx} className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs px-2.5 py-1 rounded-md">
                        {res}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-gray-100 dark:border-gray-700">
                <Button variant="outline" size="sm">Voir PLU</Button>
                <Button size="sm" className="bg-purple-600 hover:bg-purple-700 text-white">Éditer règles</Button>
              </div>
            </div>
          ))}
        </div>
      </div>
      <ModuleFeatureSuite moduleKey="land-zoning" />
    </DashboardLayout>
  );
}
