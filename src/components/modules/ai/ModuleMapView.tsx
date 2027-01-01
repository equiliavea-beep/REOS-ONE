"use client";

import React, { useMemo, useState } from "react";
import {
  Layers,
  MapPin,
  Sparkles,
  Ruler,
  Mountain,
  Droplets,
  Building2,
  Route,
  ShieldAlert,
  Crosshair,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { TechStackPanel } from "./TechStackPanel";

const TIDE = "#002934";
const EMBER = "#b75928";

interface Parcel {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  ref: string;
  area: number;
  zone: "UA" | "UB" | "AU" | "N" | "A";
  price: number;
  risk: "Faible" | "Modéré" | "Élevé";
  slope: number;
  flood: boolean;
  owner: string;
}

interface LayerDef {
  key: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const LAYERS: LayerDef[] = [
  { key: "parcels", label: "Parcelles", icon: MapPin },
  { key: "zoning", label: "PLU / Zonage", icon: Layers },
  { key: "roads", label: "Voirie & réseaux", icon: Route },
  { key: "risks", label: "Risques", icon: ShieldAlert },
  { key: "projects", label: "Projets / Chantiers", icon: Building2 },
  { key: "terrain", label: "Relief & eau", icon: Mountain },
];

const ZONE_COLORS: Record<Parcel["zone"], string> = {
  UA: "#002934",
  UB: "#537179",
  AU: "#b75928",
  N: "#193f32",
  A: "#776157",
};

const OWNERS = ["SCI Horizon", "M. Benali", "Famille Laurent", "Ville de Saint-Mars", "BTP Horizon", "Indivision Moreau", "Nexus Immobilier", "État / DGFIP"];

function seeded(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function hashKey(key: string): number {
  let h = 0;
  for (let i = 0; i < key.length; i += 1) h = (h << 5) - h + key.charCodeAt(i);
  return Math.abs(h) + 7;
}

export function ModuleMapView({ moduleKey, moduleTitle }: { moduleKey: string; moduleTitle: string }) {
  const [active, setActive] = useState<Record<string, boolean>>({
    parcels: true,
    zoning: true,
    roads: true,
    risks: true,
    projects: true,
    terrain: false,
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const parcels = useMemo<Parcel[]>(() => {
    const rand = seeded(hashKey(moduleKey));
    const zones: Parcel["zone"][] = ["UA", "UB", "AU", "N", "A"];
    const risks: Parcel["risk"][] = ["Faible", "Modéré", "Élevé"];
    const list: Parcel[] = [];
    const cols = 4;
    const cellW = 150;
    const cellH = 92;
    const gapX = 18;
    const gapY = 20;
    const startX = 70;
    const startY = 60;
    for (let i = 0; i < 12; i += 1) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const w = cellW - 14 - Math.floor(rand() * 26);
      const h = cellH - 12 - Math.floor(rand() * 18);
      const area = 420 + Math.floor(rand() * 4800);
      list.push({
        id: `p-${i}`,
        x: startX + col * (cellW + gapX) + Math.floor(rand() * 10),
        y: startY + row * (cellH + gapY) + Math.floor(rand() * 8),
        w,
        h,
        ref: `AB ${120 + i}`,
        area,
        zone: zones[Math.floor(rand() * zones.length)],
        price: Math.round(area * (90 + rand() * 320)),
        risk: risks[Math.floor(rand() * risks.length)],
        slope: Math.round(rand() * 22),
        flood: rand() > 0.72,
        owner: OWNERS[Math.floor(rand() * OWNERS.length)],
      });
    }
    return list;
  }, [moduleKey]);

  const selected = parcels.find((p) => p.id === selectedId) ?? null;

  const toggleLayer = (key: string) =>
    setActive((prev) => ({ ...prev, [key]: !prev[key] }));

  const runAiAnalysis = (focus: "general" | "conformite" | "risques" | "valeur" = "general") => {
    setAnalyzing(true);
    setAiReport(null);
    window.setTimeout(() => {
      const target = selected ?? parcels[0];
      const ratio = target.area / 10000;
      const ces = target.zone === "UA" ? 0.8 : target.zone === "UB" ? 0.55 : target.zone === "AU" ? 0.4 : 0.1;
      const buildable = Math.round(target.area * ces);
      const riskNote =
        target.risk === "Élevé" || target.flood
          ? "Aléa fort : études géotechnique G2 et inondation obligatoires avant dépôt."
          : target.risk === "Modéré"
            ? "Aléa modéré : prévoir une étude de sol et gestion des eaux pluviales."
            : "Aléa faible : contraintes géotechniques standards.";

      const focusLines: string[] = [];
      if (focus === "conformite") {
        focusLines.push(
          ``,
          `⚖️ Focus conformité & autorisations`,
          `• PLU/PLUi zone ${target.zone} : vérifier emprise, hauteur, retraits, stationnement et espaces verts.`,
          `• Servitudes : réseau, voirie, éventuelles protections (ABF, environnement).`,
          `• Dossier : PC / PA / DP selon surface et destination ; étude thermique RE2020 et étude de sol selon zone.`,
          `• Prochaine étape : consultation du Géoportail de l'Urbanisme et dépôt du certificat d'urbanisme.`
        );
      } else if (focus === "risques") {
        focusLines.push(
          ``,
          `⚠️ Focus risques & climat`,
          `• ${riskNote}`,
          `• Pente ${target.slope} % : ${target.slope > 12 ? "terrassements, soutènement et gestion des eaux à prévoir" : "terrain favorable"}.`,
          `• Inondation : ${target.flood ? "secteur TRI / zone humide — calage des planchers et rétention" : "pas d'aléa inondation majeur identifié"}.`,
          `• Recommandation climatique : îlot de fraîcheur, matériaux clairs, infiltration des pluies et ventilation naturelle.`
        );
      } else if (focus === "valeur") {
        const priceM2 = Math.round(target.price / target.area);
        focusLines.push(
          ``,
          `💰 Focus valorisation`,
          `• Prix au m² estimé : ${priceM2.toLocaleString("fr-FR")} €/m².`,
          `• Potentiel constructible ≈ ${buildable.toLocaleString("fr-FR")} m² SDP → valeur projet théorique ${(buildable * (priceM2 * 1.4)).toLocaleString("fr-FR")} € (hors coûts).`,
          `• Leviers : division parcellaire, changement de destination, densification et phasage commercial.`,
          `• À vérifier : marché local, coûts de viabilisation, réseaux et délais d'autorisation.`
        );
      }

      setAiReport(
        [
          `🛰️ Analyse IA — Parcelle ${target.ref} (${moduleTitle})`,
          ``,
          `• Surface cadastrale : ${target.area.toLocaleString("fr-FR")} m²`,
          `• Zone PLU : ${target.zone} — emprise au sol estimée ${Math.round(ces * 100)} %`,
          `• Surface constructible potentielle : ≈ ${buildable.toLocaleString("fr-FR")} m² SDP`,
          `• Pente moyenne : ${target.slope} % — ${target.slope > 12 ? "terrain en pente, terrassements à prévoir" : "topographie favorable"}`,
          `• Valeur vénale estimée : ${target.price.toLocaleString("fr-FR")} € (${Math.round(target.price / target.area)} €/m²)`,
          `• Propriétaire : ${target.owner}`,
          `• Risques : ${target.risk}${target.flood ? " + zone inondable (TRI)" : ""}`,
          ...focusLines,
          ``,
          `Recommandation : ${riskNote}`,
          `Montage conseillé : ${ratio > 0.5 ? "opération multi-lots avec phasage" : "lot unique / petite opération"} — vérifier le PLU, les réseaux et l'accès voirie avant offre.`,
        ].join("\n")
      );
      setAnalyzing(false);
    }, 700);
  };

  return (
    <>
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-4">
      {/* Carte */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white xl:col-span-3">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
          <div className="flex items-center gap-2">
            <Crosshair className="h-4 w-4" style={{ color: TIDE }} />
            <h3 className="text-sm font-semibold text-slate-900">Cartographie IA — {moduleTitle}</h3>
            <span className="rounded-full bg-[#002934]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#002934]">
              PostGIS · temps réel
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {LAYERS.map((l) => {
              const on = active[l.key];
              const Icon = l.icon;
              return (
                <button
                  key={l.key}
                  type="button"
                  onClick={() => toggleLayer(l.key)}
                  aria-pressed={on}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all",
                    on
                      ? "border-transparent text-white"
                      : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
                  )}
                  style={on ? { backgroundColor: TIDE } : undefined}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {l.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative bg-[#eef2f3]">
          <svg viewBox="0 0 760 470" className="h-[420px] w-full sm:h-[500px]" role="img" aria-label="Carte interactive des parcelles">
            {/* Fond */}
            <rect x="0" y="0" width="760" height="470" fill="#e8edef" />

            {/* Relief / eau */}
            {active.terrain && (
              <g>
                <path d="M0,360 Q180,300 360,350 T760,330 L760,470 L0,470 Z" fill="#cfe0d8" opacity="0.8" />
                <path d="M0,400 Q200,360 420,395 T760,385 L760,470 L0,470 Z" fill="#9fc4d4" opacity="0.7" />
                <text x="20" y="430" fontSize="11" fill="#38464a" fontStyle="italic">Cours d&apos;eau — zone humide</text>
              </g>
            )}

            {/* Voirie */}
            {active.roads && (
              <g stroke="#ffffff" strokeWidth="14" strokeLinecap="round">
                <line x1="0" y1="40" x2="760" y2="40" />
                <line x1="0" y1="250" x2="760" y2="250" />
                <line x1="40" y1="0" x2="40" y2="470" />
                <line x1="400" y1="0" x2="400" y2="470" />
                <line x1="700" y1="0" x2="700" y2="470" />
              </g>
            )}
            {active.roads && (
              <g stroke="#c9d2d5" strokeWidth="1.5" strokeDasharray="10 8">
                <line x1="0" y1="40" x2="760" y2="40" />
                <line x1="0" y1="250" x2="760" y2="250" />
              </g>
            )}

            {/* Zonage */}
            {active.zoning &&
              parcels.map((p) => (
                <rect
                  key={`z-${p.id}`}
                  x={p.x - 5}
                  y={p.y - 5}
                  width={p.w + 10}
                  height={p.h + 10}
                  rx="6"
                  fill={ZONE_COLORS[p.zone]}
                  opacity={selectedId === p.id ? 0.28 : 0.12}
                />
              ))}

            {/* Parcelles */}
            {active.parcels &&
              parcels.map((p) => {
                const isSel = selectedId === p.id;
                return (
                  <g
                    key={p.id}
                    onClick={() => setSelectedId(p.id)}
                    className="cursor-pointer"
                    role="button"
                    aria-label={`Parcelle ${p.ref}`}
                  >
                    <rect
                      x={p.x}
                      y={p.y}
                      width={p.w}
                      height={p.h}
                      rx="4"
                      fill={isSel ? EMBER : "#ffffff"}
                      fillOpacity={isSel ? 0.92 : 0.96}
                      stroke={isSel ? EMBER : "#9fb0b5"}
                      strokeWidth={isSel ? 2.5 : 1.2}
                    />
                    <text x={p.x + 8} y={p.y + 18} fontSize="11" fontWeight="700" fill={isSel ? "#fff" : TIDE}>
                      {p.ref}
                    </text>
                    <text x={p.x + 8} y={p.y + 33} fontSize="10" fill={isSel ? "#ffe9dd" : "#537179"}>
                      {p.area.toLocaleString("fr-FR")} m²
                    </text>
                    <text x={p.x + 8} y={p.y + p.h - 8} fontSize="9" fontWeight="600" fill={isSel ? "#fff" : "#8d8d8d"}>
                      Zone {p.zone}
                    </text>
                  </g>
                );
              })}

            {/* Projets / chantiers */}
            {active.projects && (
              <g>
                {parcels
                  .filter((_, i) => i % 3 === 0)
                  .map((p) => (
                    <g key={`proj-${p.id}`} transform={`translate(${p.x + p.w - 14}, ${p.y - 6})`}>
                      <circle r="9" fill={TIDE} stroke="#fff" strokeWidth="2" />
                      <Building2 x="-5" y="-5" width="10" height="10" color="#fff" />
                    </g>
                  ))}
              </g>
            )}

            {/* Risques */}
            {active.risks &&
              parcels
                .filter((p) => p.risk === "Élevé" || p.flood)
                .map((p) => (
                  <g key={`risk-${p.id}`} transform={`translate(${p.x + 4}, ${p.y + p.h - 16})`}>
                    <ShieldAlert className="h-4 w-4" color="#c0392b" />
                  </g>
                ))}

            {/* Boussole */}
            <g transform="translate(712, 420)">
              <circle r="22" fill="#ffffff" stroke="#c9d2d5" />
              <path d="M0,-14 L5,4 L0,0 L-5,4 Z" fill={EMBER} />
              <text y="-25" textAnchor="middle" fontSize="10" fontWeight="700" fill={TIDE}>N</text>
            </g>
            {/* Échelle */}
            <g transform="translate(24, 440)">
              <rect width="90" height="6" fill="#ffffff" stroke="#9fb0b5" />
              <rect width="45" height="6" fill={TIDE} />
              <text y="-4" fontSize="9" fill="#38464a">0 — 100 m</text>
            </g>
          </svg>

          {/* Légende */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-200 bg-white/90 px-4 py-2.5 text-[11px] text-slate-600">
            {(["UA", "UB", "AU", "N", "A"] as const).map((z) => (
              <span key={z} className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: ZONE_COLORS[z] }} />
                Zone {z}
              </span>
            ))}
            <span className="inline-flex items-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5 text-red-600" /> Risque élevé
            </span>
          </div>
        </div>
      </div>

      {/* Panneau latéral */}
      <aside className="flex flex-col gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <MapPin className="h-4 w-4" style={{ color: EMBER }} />
            {selected ? `Parcelle ${selected.ref}` : "Sélectionnez une parcelle"}
          </h4>
          {selected ? (
            <dl className="mt-3 space-y-2.5 text-sm">
              {[
                { icon: Ruler, label: "Surface", value: `${selected.area.toLocaleString("fr-FR")} m²` },
                { icon: Layers, label: "Zone PLU", value: selected.zone },
                { icon: Mountain, label: "Pente", value: `${selected.slope} %` },
                { icon: Droplets, label: "Inondation", value: selected.flood ? "Oui (TRI)" : "Non" },
                { icon: ShieldAlert, label: "Risque", value: selected.risk },
                { icon: Building2, label: "Propriétaire", value: selected.owner },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-3 border-b border-slate-50 pb-2">
                  <dt className="flex items-center gap-2 text-xs text-slate-500">
                    <row.icon className="h-3.5 w-3.5" /> {row.label}
                  </dt>
                  <dd className="text-right text-xs font-semibold text-slate-800">{row.value}</dd>
                </div>
              ))}
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-slate-500">Valeur estimée</span>
                <span className="text-base font-bold" style={{ color: TIDE }}>
                  {selected.price.toLocaleString("fr-FR")} €
                </span>
              </div>
            </dl>
          ) : (
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Cliquez sur une parcelle de la carte pour afficher sa fiche cadastrale, son zonage, les risques et sa valeur estimée par IA.
            </p>
          )}
          <button
            type="button"
            onClick={() => runAiAnalysis("general")}
            disabled={analyzing}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-opacity disabled:opacity-60"
            style={{ backgroundColor: EMBER }}
          >
            <Sparkles className={cn("h-4 w-4", analyzing && "animate-spin")} />
            {analyzing ? "Analyse satellite & PLU…" : "Analyser par IA"}
          </button>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {([
              { k: "conformite", label: "Conformité" },
              { k: "risques", label: "Risques" },
              { k: "valeur", label: "Valeur" },
            ] as const).map((f) => (
              <button
                key={f.k}
                type="button"
                disabled={analyzing}
                onClick={() => runAiAnalysis(f.k)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px] font-semibold text-slate-600 transition-colors hover:border-[#002934]/40 hover:text-[#002934] disabled:opacity-60"
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {aiReport && (
          <div className="max-h-[340px] overflow-y-auto rounded-2xl border border-[#002934]/20 bg-[#002934] p-5 text-white">
            <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-white/90">{aiReport}</pre>
          </div>
        )}
      </aside>
    </div>
    <TechStackPanel kind="map" moduleKey={moduleKey} />
    </>
  );
}
