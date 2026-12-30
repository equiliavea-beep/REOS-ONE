"use client";

import React, { useState } from "react";
import { Bot, Box, Map as MapIcon, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { getModuleByKey } from "@/config/modules";
import { ModuleAIAssistant } from "./ModuleAIAssistant";
import { ModuleMapView } from "./ModuleMapView";
import { Module3DViewer } from "./Module3DViewer";

type Cell = string | number;

interface ColumnLike {
  key: string;
  label: string;
  type?: string;
  options?: string[];
}

interface Props {
  moduleKey: string;
  moduleTitle: string;
  columns: ColumnLike[];
  rows: Cell[][];
}

type Tab = "ai" | "3d" | "map";

export function ModuleIntelligence({ moduleKey, moduleTitle, columns, rows }: Props) {
  const meta = getModuleByKey(moduleKey);
  const has3d = Boolean(meta?.has_3d);
  const hasMap = Boolean(meta?.has_map);
  const hasAi = meta?.has_ai !== false;

  const available: { key: Tab; label: string; icon: React.ComponentType<{ className?: string }>; show: boolean }[] = [
    { key: "ai", label: "Assistant IA", icon: Bot, show: hasAi },
    { key: "3d", label: "Vue 3D / BIM", icon: Box, show: has3d },
    { key: "map", label: "Cartographie IA", icon: MapIcon, show: hasMap },
  ];
  const visible = available.filter((t) => t.show);
  const [tab, setTab] = useState<Tab>(hasAi ? "ai" : has3d ? "3d" : "map");

  if (visible.length === 0) return null;

  return (
    <section aria-label="Outils d'intelligence du module" className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-[#002934]/15 bg-gradient-to-r from-[#002934] via-[#063845] to-[#0a4a5a] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-[#e8a07a]">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-white sm:text-lg">REOS Intelligence — {moduleTitle}</h2>
            <p className="text-xs text-white/70">
              IA contextuelle, jumeau numérique 3D et cartographie géospatiale connectés aux données du module.
            </p>
          </div>
        </div>
        <div role="tablist" aria-label="Outils IA" className="flex flex-wrap gap-1.5">
          {visible.map((t) => {
            const Icon = t.icon;
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setTab(t.key)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-all",
                  active ? "bg-white text-[#002934] shadow" : "bg-white/10 text-white/80 hover:bg-white/20"
                )}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      <div role="tabpanel">
        {tab === "ai" && hasAi && (
          <ModuleAIAssistant moduleKey={moduleKey} moduleTitle={moduleTitle} columns={columns} rows={rows} />
        )}
        {tab === "3d" && has3d && <Module3DViewer moduleKey={moduleKey} moduleTitle={moduleTitle} />}
        {tab === "map" && hasMap && <ModuleMapView moduleKey={moduleKey} moduleTitle={moduleTitle} />}
      </div>
    </section>
  );
}
