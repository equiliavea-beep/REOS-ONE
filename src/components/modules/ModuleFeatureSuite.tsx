"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Bell,
  Bot,
  CheckCircle2,
  ChevronRight,
  Circle,
  Download,
  FileText,
  Info,
  ListChecks,
  Plug,
  Search,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Workflow,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { getModuleCapability, type ModuleCapability } from "@/config/module-capabilities";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type SuiteTab = "features" | "workflow" | "pilotage" | "automations" | "documents" | "connectors" | "journal";

interface JournalEntry {
  at: string;
  action: string;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // quota / navigation privée
  }
}

export function ModuleFeatureSuite({ moduleKey }: { moduleKey: string }) {
  const capability = getModuleCapability(moduleKey);
  if (!capability) return null;
  return <ModuleFeatureSuiteInner capability={capability} />;
}

function ModuleFeatureSuiteInner({ capability }: { capability: ModuleCapability }) {
  const baseKey = `reos-one:suite:${capability.key}:v1`;
  const [tab, setTab] = useState<SuiteTab>("features");
  const [ready, setReady] = useState(false);
  const [featureQuery, setFeatureQuery] = useState("");
  const [doneSteps, setDoneSteps] = useState<number[]>([]);
  const [enabledAutos, setEnabledAutos] = useState<number[]>([]);
  const [connected, setConnected] = useState<number[]>([]);
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setDoneSteps(readJson<number[]>(`${baseKey}:steps`, []));
    setEnabledAutos(readJson<number[]>(`${baseKey}:autos`, []));
    setConnected(readJson<number[]>(`${baseKey}:connectors`, []));
    setJournal(readJson<JournalEntry[]>(`${baseKey}:journal`, []));
    setFeatureQuery("");
    setTab("features");
    setReady(true);
  }, [baseKey]);

  useEffect(() => {
    if (!ready) return;
    writeJson(`${baseKey}:steps`, doneSteps);
    writeJson(`${baseKey}:autos`, enabledAutos);
    writeJson(`${baseKey}:connectors`, connected);
    writeJson(`${baseKey}:journal`, journal);
  }, [ready, baseKey, doneSteps, enabledAutos, connected, journal]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 2600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const log = (action: string) => {
    setJournal((prev) => [{ at: new Date().toISOString(), action }, ...prev].slice(0, 60));
  };

  const allFeatures = useMemo(
    () => capability.features.flatMap((group) => group.items.map((item) => ({ group: group.group, item }))),
    [capability.features]
  );
  const filteredGroups = useMemo(() => {
    const q = featureQuery.trim().toLowerCase();
    return capability.features
      .map((group) => ({
        group: group.group,
        items: group.items.filter(
          (item) => !q || item.toLowerCase().includes(q) || group.group.toLowerCase().includes(q)
        ),
      }))
      .filter((group) => group.items.length > 0);
  }, [capability.features, featureQuery]);

  const toggleStep = (index: number) => {
    setDoneSteps((prev) => {
      const next = prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index];
      log(next.includes(index) ? `Étape validée : ${capability.workflow[index].step}` : `Étape rouverte : ${capability.workflow[index].step}`);
      return next;
    });
  };

  const toggleAuto = (index: number) => {
    setEnabledAutos((prev) => {
      const next = prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index];
      log(next.includes(index) ? `Automatisation activée : ${capability.automations[index].name}` : `Automatisation désactivée : ${capability.automations[index].name}`);
      return next;
    });
  };

  const toggleConnector = (index: number) => {
    setConnected((prev) => {
      const next = prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index];
      log(next.includes(index) ? `Connecteur connecté : ${capability.connectors[index].name}` : `Connecteur déconnecté : ${capability.connectors[index].name}`);
      return next;
    });
  };

  const generateDocument = (name: string, format: string, description: string) => {
    const content = [
      `REOS ONE — ${capability.title}`,
      `Document : ${name} (${format})`,
      `Description : ${description}`,
      `Date : ${new Date().toLocaleString("fr-FR")}`,
      "",
      `Synthèse : ${capability.subtitle}`,
      "",
      "Indicateurs clés :",
      ...capability.kpis.map((kpi) => `- ${kpi.label} : ${kpi.value} (${kpi.delta})`),
      "",
      "Alertes :",
      ...capability.alerts.map((alert) => `- [${alert.level}] ${alert.text}`),
    ].join("\n");
    const blob = new Blob(["\uFEFF" + content], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${capability.key}-${name.toLowerCase().replace(/[^a-z0-9]+/gi, "-")}.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setNotice(`Document généré : ${name}`);
    log(`Document généré : ${name}`);
  };

  const tabs: Array<{ key: SuiteTab; label: string; icon: React.ComponentType<{ className?: string }>; count?: number }> = [
    { key: "features", label: "Fonctionnalités", icon: Sparkles, count: allFeatures.length },
    { key: "workflow", label: "Workflow", icon: Workflow, count: capability.workflow.length },
    { key: "pilotage", label: "Pilotage & alertes", icon: Bell, count: capability.alerts.length },
    { key: "automations", label: "Automatisations", icon: Zap, count: capability.automations.length },
    { key: "documents", label: "Documents", icon: FileText, count: capability.documents.length },
    { key: "connectors", label: "Connecteurs", icon: Plug, count: capability.connectors.length },
    { key: "journal", label: "Journal", icon: ListChecks, count: journal.length },
  ];

  return (
    <section aria-label={`Suite fonctionnelle ${capability.title}`} className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-[#002934] text-[#e8a07a]">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Suite fonctionnelle complète — {capability.title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {allFeatures.length} fonctionnalités métier, {capability.workflow.length} étapes de workflow,{" "}
                {capability.automations.length} automatisations, {capability.connectors.length} connecteurs.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
              <Bot className="h-3.5 w-3.5" aria-hidden="true" />
              IA incluse
            </span>
            <Link
              href={`/saas.html?module=${capability.key}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Version HTML autonome
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div role="tablist" aria-label="Suite fonctionnelle" className="flex flex-wrap gap-1 border-b border-slate-100 px-3 pt-3">
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.key)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-t-lg border-b-2 px-3 py-2.5 text-xs font-medium transition-colors sm:text-sm",
                  active
                    ? "border-[#b75928] text-[#002934]"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
                {typeof item.count === "number" && (
                  <span className="rounded-full bg-slate-100 px-1.5 text-[10px] font-semibold text-slate-600">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="p-5" role="tabpanel">
          {tab === "features" && (
            <div className="space-y-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-sm">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                  <Input
                    value={featureQuery}
                    onChange={(event) => setFeatureQuery(event.target.value)}
                    placeholder="Rechercher une fonctionnalité…"
                    className="border-slate-200 pl-9 text-slate-900"
                    aria-label="Rechercher une fonctionnalité"
                  />
                </div>
                <p className="text-xs text-slate-500">
                  Parité concurrentielle : {capability.competitors.join(" · ")}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {filteredGroups.map((group) => (
                  <div key={group.group} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                    <h3 className="text-sm font-semibold text-[#002934]">{group.group}</h3>
                    <ul className="mt-3 space-y-2">
                      {group.items.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-600" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                {filteredGroups.length === 0 && (
                  <p className="text-sm text-slate-500">Aucune fonctionnalité ne correspond à cette recherche.</p>
                )}
              </div>
            </div>
          )}

          {tab === "workflow" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-slate-700">
                  Avancement du processus : {doneSteps.length} / {capability.workflow.length} étapes
                </span>
                <span className="text-xs text-slate-500">
                  {Math.round((doneSteps.length / Math.max(1, capability.workflow.length)) * 100)} %
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-[#0e9aa7] transition-all"
                  style={{ width: `${Math.round((doneSteps.length / Math.max(1, capability.workflow.length)) * 100)}%` }}
                />
              </div>
              <ol className="space-y-2">
                {capability.workflow.map((step, index) => {
                  const done = doneSteps.includes(index);
                  return (
                    <li key={step.step}>
                      <button
                        type="button"
                        onClick={() => toggleStep(index)}
                        className={cn(
                          "flex w-full items-center justify-between gap-4 rounded-xl border px-4 py-3 text-left transition-colors",
                          done ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-white hover:bg-slate-50"
                        )}
                      >
                        <span className="flex items-center gap-3">
                          {done ? (
                            <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                          ) : (
                            <Circle className="h-5 w-5 text-slate-300" aria-hidden="true" />
                          )}
                          <span>
                            <span className={cn("block text-sm font-medium", done ? "text-emerald-800" : "text-slate-800")}>
                              {index + 1}. {step.step}
                            </span>
                            <span className="block text-xs text-slate-500">
                              Responsable : {step.owner} · Durée : {step.duration}
                            </span>
                          </span>
                        </span>
                        <span className={cn("text-xs font-semibold", done ? "text-emerald-700" : "text-slate-400")}>
                          {done ? "Validée" : "À faire"}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}

          {tab === "pilotage" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {capability.kpis.map((kpi) => (
                  <div key={kpi.label} className="rounded-xl border border-slate-200 bg-white p-4">
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{kpi.label}</p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">{kpi.value}</p>
                    <p
                      className={cn(
                        "mt-1 text-xs font-medium",
                        kpi.trend === "up" && "text-emerald-600",
                        kpi.trend === "down" && "text-red-600",
                        kpi.trend === "flat" && "text-slate-500"
                      )}
                    >
                      {kpi.delta}
                    </p>
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-[#002934]">Alertes et points de vigilance</h3>
                {capability.alerts.map((alert) => {
                  const Icon = alert.level === "critical" ? AlertTriangle : alert.level === "warning" ? Bell : Info;
                  return (
                    <div
                      key={alert.text}
                      className={cn(
                        "flex items-start gap-3 rounded-xl border px-4 py-3 text-sm",
                        alert.level === "critical" && "border-red-200 bg-red-50 text-red-800",
                        alert.level === "warning" && "border-amber-200 bg-amber-50 text-amber-800",
                        alert.level === "info" && "border-sky-200 bg-sky-50 text-sky-800"
                      )}
                    >
                      <Icon className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
                      <span>{alert.text}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "automations" && (
            <div className="space-y-3">
              {capability.automations.map((automation, index) => {
                const active = enabledAutos.includes(index);
                return (
                  <div key={automation.name} className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">{automation.name}</h3>
                      <p className="mt-1 text-xs text-slate-500">
                        <span className="font-medium text-slate-600">Déclencheur :</span> {automation.trigger}
                      </p>
                      <p className="text-xs text-slate-500">
                        <span className="font-medium text-slate-600">Action :</span> {automation.action}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleAuto(index)}
                      aria-pressed={active}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors",
                        active ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                      )}
                    >
                      {active ? <ToggleRight className="h-4 w-4" aria-hidden="true" /> : <ToggleLeft className="h-4 w-4" aria-hidden="true" />}
                      {active ? "Automatisation active" : "Activer"}
                    </button>
                  </div>
                );
              })}
              <p className="text-xs text-slate-500">
                {enabledAutos.length} automatisation(s) active(s) sur {capability.automations.length}. Les réglages sont enregistrés dans ce navigateur.
              </p>
            </div>
          )}

          {tab === "documents" && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {capability.documents.map((documentItem) => (
                <div key={documentItem.name} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900">{documentItem.name}</h3>
                      <span className="rounded-full bg-[#002934]/10 px-2 py-0.5 text-[10px] font-semibold text-[#002934]">
                        {documentItem.format}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-500">{documentItem.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => generateDocument(documentItem.name, documentItem.format, documentItem.description)}
                    className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Générer
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === "connectors" && (
            <div className="space-y-3">
              {capability.connectors.map((connector, index) => {
                const isConnected = connected.includes(index);
                return (
                  <div key={connector.name} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                        <Plug className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900">{connector.name}</p>
                        <p className="text-xs text-slate-500">{connector.category}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleConnector(index)}
                      className={cn(
                        "rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors",
                        isConnected
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      )}
                    >
                      {isConnected ? "Connecté" : "Connecter"}
                    </button>
                  </div>
                );
              })}
              <p className="text-xs text-slate-500">
                {connected.length} connecteur(s) activé(s). Les connecteurs sont prêts à être configurés via l&apos;API ou l&apos;administration.
              </p>
            </div>
          )}

          {tab === "journal" && (
            <div className="space-y-2">
              {journal.length === 0 && (
                <p className="text-sm text-slate-500">
                  Aucune action enregistrée. Validez une étape, activez une automatisation ou générez un document pour alimenter le journal d&apos;audit local.
                </p>
              )}
              {journal.map((entry, index) => (
                <div key={`${entry.at}-${index}`} className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                  <span>{entry.action}</span>
                  <span className="whitespace-nowrap text-slate-400">
                    {new Date(entry.at).toLocaleString("fr-FR")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {notice && (
        <div role="status" className="fixed bottom-5 right-5 z-[60] flex items-center gap-2 rounded-lg border border-emerald-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          {notice}
        </div>
      )}
    </section>
  );
}
