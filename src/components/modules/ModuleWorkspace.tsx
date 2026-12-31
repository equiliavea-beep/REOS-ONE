"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  BookOpen,
  Box,
  Building,
  Building2,
  Calculator,
  CheckCircle2,
  ChevronRight,
  Database,
  Download,
  FileCheck,
  FileSignature,
  FileText,
  FolderOpen,
  Gavel,
  HardHat,
  Home,
  Layout,
  MapPin,
  Megaphone,
  Package,
  Pencil,
  Percent,
  Plug,
  Plus,
  Receipt,
  RefreshCw,
  Search,
  Shield,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  TrendingUp,
  Triangle,
  Truck,
  UserCog,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { MODULES, MODULE_CATEGORIES, getModuleByKey } from "@/config/modules";
import {
  getWorkspaceModule,
  type WorkspaceColumn,
  type WorkspaceModuleConfig,
} from "@/config/module-workspace";
import { getModuleImage } from "@/config/module-images";
import { ModuleIntelligence } from "@/components/modules/ai/ModuleIntelligence";
import { ModuleFeatureSuite } from "@/components/modules/ModuleFeatureSuite";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface RowItem {
  id: string;
  values: Array<string | number>;
}

const MODULE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "land-parcels": MapPin,
  "land-acquisition": FileText,
  "land-zoning": Shield,
  "finance-budget": Calculator,
  "finance-accounting": BookOpen,
  "finance-cashflow": Activity,
  "finance-invoices": Receipt,
  "finance-tax": Percent,
  "planning-master": Layout,
  "planning-permits": FileCheck,
  "planning-design": Triangle,
  "planning-bim": Box,
  "construction-tenders": Gavel,
  "construction-contracts": FileSignature,
  "construction-site": Activity,
  "construction-quality": ShieldCheck,
  "construction-procurement": Package,
  "sales-marketing": Megaphone,
  "sales-reservations": ShoppingCart,
  "sales-delivery": Truck,
  "sales-crm": Users,
  "management-leases": Home,
  "management-maintenance": Wrench,
  "management-assets": Building2,
  "documents-ged": FolderOpen,
  "documents-compliance": CheckCircle2,
  "analytics-dashboard": BarChart3,
  "analytics-bi": TrendingUp,
  "admin-organizations": Building,
  "admin-users": UserCog,
  "admin-integrations": Plug,
};

const PRIMARY_BTN =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-[#002934] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#063845] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#002934] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50";
const SECONDARY_BTN =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#002934] focus-visible:ring-offset-2";
const DANGER_BTN =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2";

function seedRows(config: WorkspaceModuleConfig): RowItem[] {
  return config.rows.map((values, index) => ({
    id: `${config.key}-seed-${index}`,
    values: [...values],
  }));
}

function readStoredRows(storageKey: string, config: WorkspaceModuleConfig): RowItem[] {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (
        Array.isArray(parsed) &&
        parsed.every(
          (row) =>
            row &&
            Array.isArray(row.values) &&
            row.values.length === config.columns.length
        )
      ) {
        return parsed.map((row, index) => ({
          id: String(row.id || `${config.key}-stored-${index}`),
          values: row.values,
        }));
      }
    }
  } catch {
    // Stockage indisponible ou données corrompues : on repart des données de démonstration.
  }
  return seedRows(config);
}

function formatNumber(value: number, locale: string): string {
  try {
    return new Intl.NumberFormat(locale === "fr" ? "fr-FR" : locale, {
      maximumFractionDigits: 1,
    }).format(value);
  } catch {
    return String(value);
  }
}

function formatCell(
  column: WorkspaceColumn,
  value: string | number,
  locale: string
): string {
  if (column.type === "number") {
    const numeric = typeof value === "number" ? value : Number(value);
    if (Number.isNaN(numeric)) return String(value);
    const base = formatNumber(numeric, locale);
    if (column.label.includes("€")) return `${base} €`;
    if (column.label.includes("%")) return `${base} %`;
    if (column.label.includes("m²")) return `${base} m²`;
    return base;
  }
  if (column.type === "date" && value) {
    const raw = String(value);
    const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T00:00:00` : raw);
    if (!Number.isNaN(date.getTime())) {
      try {
        return date.toLocaleDateString(locale === "fr" ? "fr-FR" : locale, {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
      } catch {
        return raw;
      }
    }
  }
  return String(value ?? "");
}

const POSITIVE_WORDS = [
  "payée",
  "paye",
  "déposée",
  "déposé",
  "terminé",
  "terminée",
  "validé",
  "validée",
  "accordé",
  "livré",
  "conforme",
  "signé",
  "clôturé",
  "attribué",
  "actif",
  "en exploitation",
  "publié",
  "connectée",
  "ok",
  "résolu",
  "vendu",
  "client",
];

const WARNING_WORDS = [
  "en cours",
  "en instruction",
  "analyse",
  "en revue",
  "en avenant",
  "à corriger",
  "à renouveler",
  "alerte",
  "envoyée",
  "commandé",
  "réservé",
  "compromis",
  "option",
  "planifié",
  "planifiée",
  "planification",
  "brouillon",
  "à préparer",
  "à lancer",
  "nouveau",
  "essai",
  "invité",
  "en travaux",
  "à configurer",
  "à livrer",
  "réserves",
  "sav",
  "moyenne",
  "basse",
];

const DANGER_WORDS = [
  "en retard",
  "refusé",
  "non conforme",
  "écart",
  "critique",
  "erreur",
  "impayé",
  "suspendu",
  "désactivé",
  "infructueux",
  "incidents",
  "retard",
  "recours",
  "annulé",
  "bloqué",
  "haute",
];

function statusTone(status: string): string {
  const normalized = status.toLowerCase().trim();
  if (DANGER_WORDS.some((word) => normalized.includes(word))) {
    return "border-red-200 bg-red-50 text-red-700";
  }
  if (POSITIVE_WORDS.some((word) => normalized.includes(word))) {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }
  if (WARNING_WORDS.some((word) => normalized.includes(word))) {
    return "border-amber-200 bg-amber-50 text-amber-700";
  }
  return "border-sky-200 bg-sky-50 text-sky-700";
}

function statusDot(tone: string): string {
  if (tone.includes("red")) return "bg-red-500";
  if (tone.includes("emerald")) return "bg-emerald-500";
  if (tone.includes("amber")) return "bg-amber-500";
  return "bg-sky-500";
}

function csvCell(value: string | number): string {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

export function ModuleWorkspace({ moduleKey }: { moduleKey: string }) {
  const config = getWorkspaceModule(moduleKey);
  if (!config) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <h1 className="text-xl font-semibold text-slate-900">Module introuvable</h1>
          <p className="mt-2 text-sm text-slate-500">
            Le module « {moduleKey} » n&apos;est pas configuré.
          </p>
        </CardContent>
      </Card>
    );
  }
  return <ModuleWorkspaceInner config={config} />;
}

function ModuleWorkspaceInner({ config }: { config: WorkspaceModuleConfig }) {
  const params = useParams();
  const locale = (params?.locale as string) || "fr";
  const storageKey = `reos-one:module:${config.key}:v1`;

  const [rows, setRows] = useState<RowItem[]>(() => seedRows(config));
  const [storageReady, setStorageReady] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [notice, setNotice] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<RowItem | null>(null);
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    setRows(readStoredRows(storageKey, config));
    setStorageReady(true);
    setSearch("");
    setStatusFilter("all");
  }, [storageKey, config]);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(rows));
    } catch {
      // Ignore les erreurs de quota / navigation privée.
    }
  }, [rows, storageKey, storageReady]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 2800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (!formOpen && !deleteTarget && !resetOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setFormOpen(false);
      setDeleteTarget(null);
      setResetOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [formOpen, deleteTarget, resetOpen]);

  const statusColumn = useMemo(
    () => config.columns.find((column) => column.type === "select"),
    [config.columns]
  );
  const statusColumnIndex = statusColumn
    ? config.columns.findIndex((column) => column.key === statusColumn.key)
    : -1;

  const numericColumn = useMemo(
    () => config.columns.find((column) => column.type === "number"),
    [config.columns]
  );
  const numericColumnIndex = numericColumn
    ? config.columns.findIndex((column) => column.key === numericColumn.key)
    : -1;

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (statusColumnIndex >= 0 && statusFilter !== "all") {
        if (String(row.values[statusColumnIndex]) !== statusFilter) return false;
      }
      if (!query) return true;
      return row.values.some((value) =>
        String(value).toLowerCase().includes(query)
      );
    });
  }, [rows, search, statusFilter, statusColumnIndex]);

  const topStatus = useMemo(() => {
    if (statusColumnIndex < 0) return null;
    const counts = new Map<string, number>();
    rows.forEach((row) => {
      const label = String(row.values[statusColumnIndex]);
      counts.set(label, (counts.get(label) || 0) + 1);
    });
    let best: { label: string; count: number } | null = null;
    counts.forEach((count, label) => {
      if (!best || count > best.count) best = { label, count };
    });
    return best as { label: string; count: number } | null;
  }, [rows, statusColumnIndex]);

  const numericKpi = useMemo(() => {
    if (!numericColumn || numericColumnIndex < 0) {
      return { label: "Champs de statut", value: String(statusColumn?.options?.length ?? 0) };
    }
    const numbers = rows
      .map((row) => Number(row.values[numericColumnIndex]))
      .filter((value) => !Number.isNaN(value));
    if (numericColumn.label.includes("%") || numericColumn.label.includes("Avancement")) {
      const average = numbers.length
        ? numbers.reduce((sum, value) => sum + value, 0) / numbers.length
        : 0;
      return {
        label: `${numericColumn.label} (moyenne)`,
        value: `${formatNumber(average, locale)} %`,
      };
    }
    const total = numbers.reduce((sum, value) => sum + value, 0);
    const suffix = numericColumn.label.includes("€") ? " €" : "";
    return {
      label: `${numericColumn.label} (total)`,
      value: `${formatNumber(total, locale)}${suffix}`,
    };
  }, [rows, numericColumn, numericColumnIndex, locale, statusColumn]);

  const Icon = MODULE_ICONS[config.key] || FolderOpen;
  const moduleMeta = getModuleByKey(config.key);
  const category = MODULE_CATEGORIES.find((cat) => cat.key === moduleMeta?.category);

  const relatedModules = useMemo(() => {
    const categoryKey = moduleMeta?.category;
    const sameCategory = MODULES.filter(
      (mod) => mod.key !== config.key && mod.is_enabled && (!categoryKey || mod.category === categoryKey)
    );
    const fallback = MODULES.filter(
      (mod) => mod.key !== config.key && mod.is_enabled && mod.category !== categoryKey
    );
    return [...sameCategory, ...fallback].slice(0, 4);
  }, [config.key, moduleMeta?.category]);

  const openCreate = () => {
    const defaults: Record<string, string> = {};
    config.columns.forEach((column) => {
      if (column.type === "select") {
        defaults[column.key] = column.options?.[0] ?? "";
      } else if (column.type === "date") {
        defaults[column.key] = new Date().toISOString().slice(0, 10);
      } else {
        defaults[column.key] = "";
      }
    });
    setFormValues(defaults);
    setEditingId(null);
    setFormError(null);
    setFormOpen(true);
  };

  const openEdit = (row: RowItem) => {
    const values: Record<string, string> = {};
    config.columns.forEach((column, index) => {
      values[column.key] = String(row.values[index] ?? "");
    });
    setFormValues(values);
    setEditingId(row.id);
    setFormError(null);
    setFormOpen(true);
  };

  const saveForm = (event: React.FormEvent) => {
    event.preventDefault();
    const firstColumn = config.columns[0];
    const firstValue = (formValues[firstColumn.key] || "").trim();
    if (!firstValue) {
      setFormError(`Le champ « ${firstColumn.label} » est obligatoire.`);
      return;
    }
    const values = config.columns.map((column, index) => {
      const raw = formValues[column.key] ?? "";
      if (column.type === "number") {
        const numeric = Number(raw);
        if (Number.isNaN(numeric)) {
          throw new Error(column.label);
        }
        return numeric;
      }
      return raw.trim();
    });

    try {
      if (editingId) {
        setRows((prev) =>
          prev.map((row) => (row.id === editingId ? { ...row, values } : row))
        );
        setNotice(`${config.entityLabel.charAt(0).toUpperCase() + config.entityLabel.slice(1)} mis à jour`);
      } else {
        const newRow: RowItem = {
          id: `${config.key}-${Date.now()}`,
          values,
        };
        setRows((prev) => [newRow, ...prev]);
        setNotice(`${config.entityLabel.charAt(0).toUpperCase() + config.entityLabel.slice(1)} ajouté`);
      }
      setFormOpen(false);
      setFormError(null);
    } catch (error) {
      if (error instanceof Error) {
        setFormError(`Valeur numérique invalide pour « ${error.message} ».`);
      }
    }
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setRows((prev) => prev.filter((row) => row.id !== deleteTarget.id));
    setDeleteTarget(null);
    setNotice(`${config.entityLabel.charAt(0).toUpperCase() + config.entityLabel.slice(1)} supprimé`);
  };

  const confirmReset = () => {
    setRows(seedRows(config));
    setResetOpen(false);
    setSearch("");
    setStatusFilter("all");
    setNotice("Données de démonstration restaurées");
  };

  const exportCsv = () => {
    const header = config.columns.map((column) => csvCell(column.label)).join(";");
    const lines = filteredRows.map((row) =>
      row.values
        .map((value, index) => {
          const column = config.columns[index];
          if (column.type === "number") return csvCell(String(value).replace(".", ","));
          return csvCell(String(value));
        })
        .join(";")
    );
    const blob = new Blob(["\uFEFF" + [header, ...lines].join("\r\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${config.key}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setNotice("Export CSV généré");
  };

  const hasActiveFilters = search.trim().length > 0 || statusFilter !== "all";

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="relative min-h-[230px] overflow-hidden rounded-2xl border border-[#002934]/20 bg-[#002934]">
        <Image
          src={config.image}
          alt={config.title}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 1100px"
          className="object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#04181e] via-[#002934]/85 to-[#002934]/25" />
        <div className="relative z-10 flex flex-col gap-4 p-6 sm:p-8">
          <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-300">
            <Link href={`/${locale}/dashboard`} className="transition-colors hover:text-white">
              Tableau de bord
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            {category && (
              <>
                <span>{category.label}</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </>
            )}
            <span className="font-medium text-white">{config.title}</span>
          </nav>

          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-[#b75928] text-white shadow-lg">
              <Icon className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {config.title}
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm text-slate-300 sm:text-base">
                {config.subtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
              <Database className="h-3.5 w-3.5" aria-hidden="true" />
              {rows.length} {config.entityPlural}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              Données synchronisées localement
            </span>
          </div>
        </div>
      </section>

      {/* KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3" aria-label="Indicateurs clés">
        <Card className="border-slate-200">
          <CardContent className="flex items-center justify-between gap-4 p-5">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Total {config.entityPlural}
              </p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{rows.length}</p>
              <p className="mt-1 text-xs text-slate-500">
                {filteredRows.length} affiché{filteredRows.length > 1 ? "s" : ""}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Database className="h-5 w-5" aria-hidden="true" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardContent className="flex items-center justify-between gap-4 p-5">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium uppercase tracking-wider text-slate-500">
                {numericKpi.label}
              </p>
              <p className="mt-1 truncate text-2xl font-bold text-slate-900">
                {numericKpi.value}
              </p>
              <p className="mt-1 text-xs text-slate-500">Calculé sur les données actuelles</p>
            </div>
            <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-[#002934]/10 text-[#002934]">
              <TrendingUp className="h-5 w-5" aria-hidden="true" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardContent className="flex items-center justify-between gap-4 p-5">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium uppercase tracking-wider text-slate-500">
                Statut principal
              </p>
              <p className="mt-1 truncate text-2xl font-bold text-slate-900">
                {topStatus ? `${topStatus.count} · ${topStatus.label}` : `${statusColumn?.options?.length ?? 0} statuts`}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {topStatus ? "Statut le plus fréquent" : "Aucun statut configuré"}
              </p>
            </div>
            <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Intelligence IA / 3D / Cartographie */}
      <ModuleIntelligence
        moduleKey={config.key}
        moduleTitle={config.title}
        columns={config.columns}
        rows={rows.map((r) => r.values)}
      />

      {/* Table workspace */}
      <Card className="border-slate-200">
        <CardContent className="p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:max-w-xs">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={`Rechercher un ${config.entityLabel}…`}
                  className="border-slate-200 pl-9 text-slate-900"
                  aria-label={`Rechercher un ${config.entityLabel}`}
                  data-testid="module-search"
                />
              </div>
              {statusColumn && (
                <div className="relative">
                  <select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                    aria-label="Filtrer par statut"
                    data-testid="module-status-filter"
                    className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#002934] sm:w-52"
                  >
                    <option value="all">Tous les statuts</option>
                    {statusColumn.options?.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={exportCsv}
                className={SECONDARY_BTN}
                disabled={filteredRows.length === 0}
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Exporter CSV
              </button>
              <button
                type="button"
                onClick={() => setResetOpen(true)}
                className={SECONDARY_BTN}
                title="Restaurer les données de démonstration"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Réinitialiser
              </button>
              <button
                type="button"
                onClick={openCreate}
                className={PRIMARY_BTN}
                data-testid="module-new"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Nouveau {config.entityLabel}
              </button>
            </div>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                  {config.columns.map((column) => (
                    <th key={column.key} scope="col" className="px-3 py-3 font-medium">
                      {column.label}
                    </th>
                  ))}
                  <th scope="col" className="px-3 py-3 text-right font-medium">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => openEdit(row)}
                    className="cursor-pointer border-b border-slate-100 transition-colors last:border-b-0 hover:bg-[#002934]/[0.04]"
                  >
                    {config.columns.map((column, index) => {
                      const rawValue = row.values[index];
                      if (column.type === "select") {
                        const text = String(rawValue);
                        const tone = statusTone(text);
                        return (
                          <td key={column.key} className="px-3 py-3">
                            <span
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
                                tone
                              )}
                            >
                              <span className={cn("h-1.5 w-1.5 rounded-full", statusDot(tone))} aria-hidden="true" />
                              {text}
                            </span>
                          </td>
                        );
                      }
                      return (
                        <td
                          key={column.key}
                          className={cn(
                            "px-3 py-3",
                            index === 0
                              ? "font-medium text-slate-900"
                              : "text-slate-600"
                          )}
                        >
                          {formatCell(column, rawValue, locale)}
                        </td>
                      );
                    })}
                    <td className="px-3 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            openEdit(row);
                          }}
                          aria-label={`Modifier ${String(row.values[0])}`}
                          title="Modifier"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            setDeleteTarget(row);
                          }}
                          aria-label={`Supprimer ${String(row.values[0])}`}
                          title="Supprimer"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredRows.length === 0 && (
                  <tr>
                    <td colSpan={config.columns.length + 1} className="px-3 py-14 text-center">
                      <div className="mx-auto flex max-w-sm flex-col items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                          <Search className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">
                            Aucun {config.entityLabel} trouvé
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            {hasActiveFilters
                              ? "Modifiez votre recherche ou vos filtres pour afficher plus de résultats."
                              : "Commencez par ajouter un premier élément à ce module."}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-2">
                          {hasActiveFilters && (
                            <button
                              type="button"
                              onClick={() => {
                                setSearch("");
                                setStatusFilter("all");
                              }}
                              className={SECONDARY_BTN}
                            >
                              Effacer les filtres
                            </button>
                          )}
                          <button type="button" onClick={openCreate} className={PRIMARY_BTN}>
                            <Plus className="h-4 w-4" aria-hidden="true" />
                            Nouveau {config.entityLabel}
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-col gap-1 border-t border-slate-100 pt-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <span>
              {filteredRows.length} sur {rows.length} {config.entityPlural}
            </span>
            <span>Les modifications sont enregistrées automatiquement dans ce navigateur.</span>
          </div>
        </CardContent>
      </Card>

      {/* Suite fonctionnelle complète (parité concurrentielle) */}
      <ModuleFeatureSuite moduleKey={config.key} />

      {/* Related modules */}
      {relatedModules.length > 0 && (
        <section aria-labelledby="related-modules-title">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="related-modules-title" className="text-lg font-semibold text-slate-900">
              Modules associés
            </h2>
            <Link
              href={`/${locale}/dashboard`}
              className="inline-flex items-center gap-1 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
            >
              Tout voir
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {relatedModules.map((mod) => {
              const RelatedIcon = MODULE_ICONS[mod.key] || FolderOpen;
              return (
                <Link
                  key={mod.key}
                  href={`/${locale}/dashboard/${mod.key}`}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#002934]/50 hover:shadow-md"
                >
                  <div className="relative h-28 overflow-hidden bg-slate-900">
                    <Image
                      src={getModuleImage(mod.key)}
                      alt={mod.name}
                      fill
                      sizes="(max-width: 640px) 100vw, 300px"
                      className="object-cover opacity-80 transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                    <div className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-lg bg-[#b75928] text-white shadow">
                      <RelatedIcon className="h-4 w-4" aria-hidden="true" />
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="text-sm font-semibold text-slate-900 group-hover:text-[#002934]">
                      {mod.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                      {mod.description}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-slate-700">
                      Ouvrir le module
                      <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Create / Edit modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="module-form-title"
        >
          <div
            className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
            onClick={() => setFormOpen(false)}
            aria-hidden="true"
          />
          <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#002934]/10 text-[#002934]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <h2 id="module-form-title" className="text-base font-semibold text-slate-900">
                    {editingId ? `Modifier ${config.entityLabel}` : `Nouveau ${config.entityLabel}`}
                  </h2>
                  <p className="text-xs text-slate-500">{config.title}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                aria-label="Fermer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={saveForm} className="space-y-5 p-6" noValidate>
              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {config.columns.map((column, index) => {
                  const isWide = column.type === "select" || index === 0;
                  return (
                    <div
                      key={column.key}
                      className={cn("space-y-1.5", isWide && "sm:col-span-2")}
                    >
                      <Label htmlFor={`field-${column.key}`} className="text-slate-700">
                        {column.label}
                        {index === 0 && <span className="ml-0.5 text-red-500">*</span>}
                      </Label>
                      {column.type === "select" ? (
                        <select
                          id={`field-${column.key}`}
                          value={formValues[column.key] ?? ""}
                          onChange={(event) =>
                            setFormValues((prev) => ({
                              ...prev,
                              [column.key]: event.target.value,
                            }))
                          }
                          className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#002934]"
                        >
                          {column.options?.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <Input
                          id={`field-${column.key}`}
                          type={
                            column.type === "number"
                              ? "number"
                              : column.type === "date"
                                ? "date"
                                : "text"
                          }
                          step={column.type === "number" ? "any" : undefined}
                          value={formValues[column.key] ?? ""}
                          onChange={(event) =>
                            setFormValues((prev) => ({
                              ...prev,
                              [column.key]: event.target.value,
                            }))
                          }
                          placeholder={
                            column.type === "number"
                              ? "0"
                              : `Saisir ${column.label.toLowerCase()}…`
                          }
                          className="border-slate-200 text-slate-900"
                          autoFocus={index === 0}
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setFormOpen(false)}
                  className="text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                >
                  Annuler
                </Button>
                <button type="submit" className={PRIMARY_BTN} data-testid="module-save">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  {editingId ? "Enregistrer les modifications" : `Créer le ${config.entityLabel}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
        >
          <div
            className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
            onClick={() => setDeleteTarget(null)}
            aria-hidden="true"
          />
          <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
                <Trash2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 id="delete-dialog-title" className="text-base font-semibold text-slate-900">
                  Supprimer ce {config.entityLabel} ?
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  « {String(deleteTarget.values[0])} » sera définitivement retiré de ce module.
                </p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className={SECONDARY_BTN}
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className={DANGER_BTN}
                data-testid="module-confirm-delete"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset confirmation */}
      {resetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div
            className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
            onClick={() => setResetOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-[#002934]/10 text-[#002934]">
                <RefreshCw className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 id="reset-dialog-title" className="text-base font-semibold text-slate-900">
                  Réinitialiser les données ?
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  Vos ajouts, modifications et suppressions sur ce module seront remplacés par les données de démonstration.
                </p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetOpen(false)}
                className={SECONDARY_BTN}
              >
                Annuler
              </button>
              <button type="button" onClick={confirmReset} className={PRIMARY_BTN}>
                Réinitialiser
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {notice && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-[60] flex items-center gap-2 rounded-lg border border-emerald-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          {notice}
        </div>
      )}
    </div>
  );
}
