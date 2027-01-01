"use client";

import React, { useState } from "react";
import { Cpu, Rocket, ChevronDown, CheckCircle2, Plug, FlaskConical } from "lucide-react";
import { cn } from "@/lib/utils";
import { getTechProfile, type TechMaturity } from "@/config/intelligence-tech";

const MATURITY: Record<TechMaturity, { label: string; cls: string; icon: React.ComponentType<{ className?: string }> }> = {
  native: {
    label: "Intégré",
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: CheckCircle2,
  },
  connector: {
    label: "Connecteur",
    cls: "bg-sky-50 text-sky-700 border-sky-200",
    icon: Plug,
  },
  emerging: {
    label: "Émergent",
    cls: "bg-violet-50 text-violet-700 border-violet-200",
    icon: FlaskConical,
  },
};

interface Props {
  kind: "ai" | "bim" | "map";
  moduleKey: string;
  /** compact = une seule colonne, pour les panneaux latéraux. */
  compact?: boolean;
  className?: string;
}

export function TechStackPanel({ kind, moduleKey, compact = false, className }: Props) {
  const profile = getTechProfile(kind, moduleKey);
  const [showFuture, setShowFuture] = useState(!compact);

  return (
    <section
      aria-label="Technologies actuelles et futures"
      className={cn(
        "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#002934] text-[#e8a07a]">
            <Cpu className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h4 className="text-sm font-semibold text-slate-900">
              Technologies {kind === "bim" ? "BIM & 3D" : kind === "map" ? "géospatiales" : "d'intelligence artificielle"}
            </h4>
            <p className="text-[11px] text-slate-500">
              Socle 2026 · feuille de route actuelle et future
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {(Object.keys(MATURITY) as TechMaturity[]).map((m) => {
            const M = MATURITY[m];
            return (
              <span
                key={m}
                className={cn("hidden items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold sm:inline-flex", M.cls)}
              >
                <M.icon className="h-3 w-3" />
                {M.label}
              </span>
            );
          })}
        </div>
      </div>

      <div className={cn("mt-4 grid grid-cols-1 gap-4", compact ? "" : "lg:grid-cols-2")}>
        <TechColumn
          icon={<CheckCircle2 className="h-4 w-4 text-emerald-600" />}
          title="Actuel & opérationnel"
          items={profile.current}
        />
        <div>
          <button
            type="button"
            onClick={() => setShowFuture((v) => !v)}
            aria-expanded={showFuture}
            className="flex w-full items-center justify-between gap-2 text-left"
          >
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-700">
              <Rocket className="h-4 w-4" />
              Futur & R&D
              <span className="rounded-full bg-violet-50 px-2 py-0.5 text-[10px] font-semibold text-violet-700">
                {profile.future.length}
              </span>
            </span>
            <ChevronDown className={cn("h-4 w-4 text-slate-400 transition-transform", showFuture && "rotate-180")} />
          </button>
          {showFuture && (
            <div className="mt-2.5 space-y-2">
              {profile.future.map((item) => (
                <TechRow key={item.label} item={item} />
              ))}
            </div>
          )}
        </div>
      </div>

      <p className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-500">
        Les briques marquées <strong>« Connecteur »</strong> sont prêtes à être branchées avec vos clés
        (LLM, Google Maps / Géoportail, Autodesk / IFC, Supabase). Les fonctions <strong>« Intégré »</strong>{" "}
        utilisent déjà les données du module ; les fonctions <strong>« Émergent »</strong> décrivent la
        trajectoire technologique REOS ONE.
      </p>
    </section>
  );
}

function TechColumn({
  icon,
  title,
  items,
}: {
  icon: React.ReactNode;
  title: string;
  items: ReturnType<typeof getTechProfile>["current"];
}) {
  return (
    <div>
      <h5 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
        {icon}
        {title}
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
          {items.length}
        </span>
      </h5>
      <div className="mt-2.5 space-y-2">
        {items.map((item) => (
          <TechRow key={item.label} item={item} />
        ))}
      </div>
    </div>
  );
}

function TechRow({ item }: { item: ReturnType<typeof getTechProfile>["current"][number] }) {
  const M = MATURITY[item.maturity];
  return (
    <div className="rounded-xl border border-slate-100 bg-white p-3 transition-colors hover:border-slate-200 hover:bg-slate-50/60">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[13px] font-semibold leading-snug text-slate-800">{item.label}</p>
        <span className={cn("inline-flex flex-shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide", M.cls)}>
          <M.icon className="h-3 w-3" />
          {M.label}
        </span>
      </div>
      <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500">{item.detail}</p>
    </div>
  );
}
