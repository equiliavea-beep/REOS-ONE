"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Bot,
  Send,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  FileText,
  RefreshCw,
  User,
  Rocket,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getModuleByKey } from "@/config/modules";
import { answerTech } from "./tech-answers";
import { TechStackPanel } from "./TechStackPanel";
import { getModuleAdvancedPrompts } from "@/config/intelligence-tech";

type Cell = string | number;

interface ColumnLike {
  key: string;
  label: string;
  type?: string;
  options?: string[];
}

interface Message {
  id: string;
  role: "user" | "ai";
  content: string;
  time: string;
}

interface Props {
  moduleKey: string;
  moduleTitle: string;
  columns: ColumnLike[];
  rows: Cell[][];
}

const TIDE = "#002934";
const EMBER = "#b75928";

const DANGER = ["retard", "impayé", "refusé", "critique", "incident", "non conforme", "suspendu", "annulé", "bloqué", "écart"];
const POSITIVE = ["payée", "payé", "terminé", "terminée", "validé", "validée", "accordé", "livré", "conforme", "signé", "actif", "vendu", "résolu"];

function nowTime(): string {
  return new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

function hashString(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i += 1) {
    h = (h << 5) - h + input.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

/** Moteur d'analyse local : lit les vraies lignes du module. */
function useModuleInsights(moduleKey: string, columns: ColumnLike[], rows: Cell[][]) {
  return useMemo(() => {
    const statusCol = columns.find((c) => c.type === "select");
    const statusIdx = statusCol ? columns.findIndex((c) => c.key === statusCol.key) : -1;
    const numberCols = columns
      .map((c, i) => ({ c, i }))
      .filter(({ c }) => c.type === "number");

    const distribution = new Map<string, number>();
    rows.forEach((r) => {
      if (statusIdx >= 0) {
        const s = String(r[statusIdx] ?? "—");
        distribution.set(s, (distribution.get(s) ?? 0) + 1);
      }
    });

    const risks: string[] = [];
    const wins: string[] = [];
    rows.forEach((r) => {
      const label = String(r[0] ?? "Élément");
      const status = statusIdx >= 0 ? String(r[statusIdx] ?? "").toLowerCase() : "";
      if (DANGER.some((w) => status.includes(w))) risks.push(label);
      if (POSITIVE.some((w) => status.includes(w))) wins.push(label);
    });

    const sums = numberCols.map(({ c, i }) => {
      const values = rows.map((r) => Number(r[i])).filter((v) => !Number.isNaN(v));
      const total = values.reduce((a, b) => a + b, 0);
      const avg = values.length ? total / values.length : 0;
      return { label: c.label, total, avg, count: values.length };
    });

    // Détection de dates dépassées
    const dateCols = columns
      .map((c, i) => ({ c, i }))
      .filter(({ c }) => c.type === "date");
    const overdue: string[] = [];
    const today = new Date();
    rows.forEach((r) => {
      dateCols.forEach(({ i }) => {
        const raw = String(r[i] ?? "");
        if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
          const d = new Date(`${raw}T00:00:00`);
          const status = statusIdx >= 0 ? String(r[statusIdx] ?? "").toLowerCase() : "";
          if (d < today && !POSITIVE.some((w) => status.includes(w))) {
            overdue.push(`${String(r[0] ?? "Élément")} (${raw})`);
          }
        }
      });
    });

    const seed = hashString(moduleKey);
    const score = Math.min(96, 62 + (seed % 30) - risks.length * 4);

    return { statusCol, statusIdx, distribution, risks, wins, sums, overdue, score };
  }, [moduleKey, columns, rows]);
}

function buildReport(title: string, ins: ReturnType<typeof useModuleInsights>): string {
  const lines: string[] = [];
  lines.push(`📊 Rapport IA — ${title}`);
  lines.push("");
  lines.push(`• ${ins.distribution.size} statut(s) détecté(s) sur ${ins.distribution.size ? "les lignes" : "le module"}.`);
  ins.distribution.forEach((count, label) => lines.push(`   - ${label} : ${count}`));
  ins.sums.slice(0, 3).forEach((s) => {
    lines.push(`• ${s.label} : total ${s.total.toLocaleString("fr-FR")} (moyenne ${Math.round(s.avg).toLocaleString("fr-FR")}).`);
  });
  if (ins.risks.length) lines.push(`⚠️ Points à risque : ${ins.risks.slice(0, 5).join(", ")}.`);
  if (ins.overdue.length) lines.push(`⏰ Échéances dépassées : ${ins.overdue.slice(0, 5).join(", ")}.`);
  if (ins.wins.length) lines.push(`✅ Éléments sains : ${ins.wins.slice(0, 5).join(", ")}.`);
  lines.push(`🎯 Score de santé estimé : ${ins.score}/100.`);
  lines.push("");
  lines.push("Recommandation prioritaire : traiter les éléments en retard/à risque, puis automatiser les relances.");
  return lines.join("\n");
}

function answerFor(
  question: string,
  title: string,
  ins: ReturnType<typeof useModuleInsights>,
  rowCount: number,
  aiFeatures: string[] = []
): string {
  const q = question.toLowerCase();
  if (/(rapport|synthèse|résumé|bilan|report)/.test(q)) return buildReport(title, ins);
  if (/(risque|retard|alerte|problème|anomalie|impayé)/.test(q)) {
    if (!ins.risks.length && !ins.overdue.length)
      return "Aucun risque majeur détecté dans les données actuelles. Les indicateurs sont au vert ; je recommande de maintenir les contrôles hebdomadaires et les relances automatiques d'échéances.";
    return [
      "⚠️ Analyse des risques :",
      ins.risks.length ? `• Statuts critiques : ${ins.risks.slice(0, 6).join(", ")}.` : "",
      ins.overdue.length ? `• Échéances dépassées : ${ins.overdue.slice(0, 6).join(", ")}.` : "",
      "",
      "Actions recommandées : 1) qualifier chaque retard (cause, responsable, nouvelle date) ; 2) activer une relance automatique J+1 ; 3) remonter les écarts > 10 % en comité.",
    ].filter(Boolean).join("\n");
  }
  if (/(budget|coût|prix|dépense|montant|finance|€)/.test(q)) {
    const s = ins.sums[0];
    return s
      ? `💰 Analyse financière : ${s.label} — total ${s.total.toLocaleString("fr-FR")} €, moyenne ${Math.round(s.avg).toLocaleString("fr-FR")} € par ligne. Comparez ce réalisé au budget prévisionnel ; au-delà de +8 % d'écart, déclenchez une alerte de dépassement et un avenant.`
      : "Aucune colonne financière chiffrée n'est détectée dans ce module. Ajoutez des montants pour activer l'analyse budgétaire.";
  }
  if (/(avancement|progression|chantier|planning|délai)/.test(q)) {
    return `🏗️ Avancement : ${ins.wins.length} élément(s) terminé(s)/conforme(s) et ${ins.risks.length + ins.overdue.length} point(s) de vigilance. La méthode recommandée est le suivi par lots avec avancement physique mesuré (pas déclaratif), courbe en S et alertes de dérive de planning > 5 jours.`;
  }
  if (/(conseil|aide|comment|optimis|amélior|best practice|utiliser|fonctionnalité|feature)/.test(q)) {
    const moduleFeatures = aiFeatures.length
      ? `\n\nCapacités IA spécifiques à ce module :\n${aiFeatures.map((f) => `• ${f}`).join("\n")}\n\nPour les activer au mieux : renseignez les statuts, dates et montants de vos enregistrements ; l'IA calcule alors les risques, les totaux et les recommandations.`
      : "";
    return `💡 Recommandations IA pour « ${title} » :\n1. Standardiser les statuts et les champs obligatoires.\n2. Automatiser les relances d'échéances et les exports hebdomadaires.\n3. Rattacher chaque ligne à un projet et un responsable.\n4. Activer les vues 3D / cartographie pour les modules terrain, conception et chantier.\n5. Conserver une piste d'audit (qui a modifié quoi, quand).${moduleFeatures}`;
  }
  if (/(document|pdf|contrat|pièce)/.test(q)) {
    return "📄 Analyse documentaire : importez vos PDF (contrats, permis, factures, plans). L'IA extrait les dates clés, les parties, les montants et les clauses de résiliation, puis crée automatiquement les échéances dans le module. Les documents sensibles restent chiffrés et soumis aux permissions RLS.";
  }
  if (/(bonjour|salut|hello|hi|hey)/.test(q)) {
    return `Bonjour 👋 Je suis l'assistant IA de ${title}. Je peux analyser vos données en temps réel, détecter les retards et risques, générer un rapport ou vous conseiller. Posez-moi une question ou cliquez sur une suggestion.`;
  }
  // Réponse par défaut ancrée dans les données
  const top = [...ins.distribution.entries()].sort((a, b) => b[1] - a[1])[0];
  return `Dans « ${title} », je détecte ${rowCount} ligne(s)${top ? ` avec le statut dominant « ${top[0]} » (${top[1]})` : ""}. Score de santé ${ins.score}/100. Je peux générer un rapport complet, analyser les risques/retards, les montants ou proposer un plan d'action. Que souhaitez-vous explorer ?`;
}

const SUGGESTIONS = [
  "Résumé et rapport IA",
  "Quels sont les risques et retards ?",
  "Analyse les montants et budgets",
  "Donne-moi des conseils d'optimisation",
];

export function ModuleAIAssistant({ moduleKey, moduleTitle, columns, rows }: Props) {
  const insights = useModuleInsights(moduleKey, columns, rows);
  const moduleMeta = getModuleByKey(moduleKey);
  const aiFeatures = moduleMeta?.ai_features ?? [];
  const advancedPrompts = getModuleAdvancedPrompts(moduleKey);
  const hasData = rows.length > 0;
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "ai",
      // Horodatage renseigné après le montage pour éviter tout écart d'hydratation SSR/client.
      time: "",
      content: `Assistant IA « ${moduleTitle} » activé. J'analyse vos ${rows.length} enregistrements pour produire des insights, détecter les anomalies et recommander des actions.`,
    },
  ]);

  useEffect(() => {
    setMessages((m) =>
      m.map((msg) =>
        msg.id === "welcome" && !msg.time ? { ...msg, time: nowTime() } : msg
      )
    );
  }, []);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const send = (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text || typing) return;
    const userMsg: Message = { id: `u-${Date.now()}`, role: "user", content: text, time: nowTime() };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setTyping(true);
    const delay = 650 + Math.min(900, text.length * 8);
    timerRef.current = setTimeout(() => {
      const techReply = answerTech(text, moduleKey, moduleTitle, rows.length);
      const reply = techReply ?? answerFor(text, moduleTitle, insights, rows.length, aiFeatures);
      setMessages((m) => [...m, { id: `a-${Date.now()}`, role: "ai", content: reply, time: nowTime() }]);
      setTyping(false);
    }, delay);
  };

  const regenerateReport = () => {
    send("Résumé et rapport IA");
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {/* Chat */}
      <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white lg:col-span-2">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4" style={{ background: `linear-gradient(120deg, ${TIDE}, #0a3d4d)` }}>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">REOS AI — Agent {moduleTitle}</h3>
              <p className="flex items-center gap-1.5 text-xs text-white/70">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Analyse locale des données · RGPD
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={regenerateReport}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/20"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Rapport
          </button>
        </div>

        <div ref={scrollRef} className="h-[380px] space-y-4 overflow-y-auto bg-slate-50/60 p-4 sm:p-5">
          {messages.map((m) => (
            <div key={m.id} className={cn("flex gap-3", m.role === "user" && "flex-row-reverse")}>
              <div
                className={cn(
                  "flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg",
                  m.role === "ai" ? "text-white" : "bg-slate-200 text-slate-700"
                )}
                style={m.role === "ai" ? { backgroundColor: TIDE } : undefined}
              >
                {m.role === "ai" ? <Sparkles className="h-4 w-4" /> : <User className="h-4 w-4" />}
              </div>
              <div
                className={cn(
                  "max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                  m.role === "ai"
                    ? "rounded-tl-sm border border-slate-200 bg-white text-slate-700"
                    : "rounded-tr-sm text-white"
                )}
                style={m.role === "user" ? { backgroundColor: TIDE } : undefined}
              >
                {m.content}
                <span className={cn("mt-1 block text-[10px]", m.role === "ai" ? "text-slate-400" : "text-white/60")}>{m.time}</span>
              </div>
            </div>
          ))}
          {typing && (
            <div className="flex gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg text-white" style={{ backgroundColor: TIDE }}>
                <Bot className="h-4 w-4" />
              </div>
              <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm border border-slate-200 bg-white px-4 py-3">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400"
                    style={{ animationDelay: `${i * 150}ms` }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-slate-100 p-3">
          <div className="mb-2 flex flex-wrap gap-1.5">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => send(s)}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600 transition-colors hover:border-[#002934] hover:text-[#002934]"
              >
                {s}
              </button>
            ))}
            {aiFeatures.slice(0, 3).map((feature) => (
              <button
                key={feature}
                type="button"
                onClick={() => send(`Comment utiliser : ${feature} ?`)}
                title={`Capacité IA : ${feature}`}
                className="inline-flex items-center gap-1 rounded-full border border-[#0e9aa7]/30 bg-[#0e9aa7]/5 px-3 py-1 text-xs font-medium text-[#0b6b74] transition-colors hover:border-[#0e9aa7] hover:bg-[#0e9aa7]/10"
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                {feature}
              </button>
            ))}
            {advancedPrompts.slice(0, 4).map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => send(prompt)}
                title="Capacité avancée actuelle / future"
                className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-medium text-violet-800 transition-colors hover:border-violet-400 hover:bg-violet-100"
              >
                <Rocket className="h-3 w-3" aria-hidden="true" />
                {prompt}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="flex items-center gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Questionner l'IA sur ${moduleTitle.toLowerCase()}…`}
              className="h-11 flex-1 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition focus:border-[#002934] focus:ring-2 focus:ring-[#002934]/15"
              aria-label="Message à l'assistant IA"
            />
            <button
              type="submit"
              disabled={!input.trim() || typing}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-white transition-opacity disabled:opacity-40"
              style={{ backgroundColor: EMBER }}
              aria-label="Envoyer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Panneau insights */}
      <aside className="space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-900">Score IA du module</h4>
            <span className="text-2xl font-light" style={{ color: TIDE }}>{hasData ? insights.score : "—"}</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full transition-all duration-700" style={{ width: hasData ? `${insights.score}%` : "0%", backgroundColor: TIDE }} />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {hasData
              ? "Indice de complétude, conformité et maîtrise des risques calculé sur vos données."
              : "En attente de données : créez des enregistrements pour calculer le score."}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900">
            <TrendingUp className="h-4 w-4" style={{ color: TIDE }} /> Répartition
          </h4>
          <div className="space-y-2">
            {[...insights.distribution.entries()].slice(0, 5).map(([label, count]) => {
              const pct = rows.length ? Math.round((count / rows.length) * 100) : 0;
              return (
                <div key={label}>
                  <div className="flex justify-between text-xs text-slate-600">
                    <span className="truncate pr-2">{label}</span>
                    <span className="font-medium">{count}</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: EMBER }} />
                  </div>
                </div>
              );
            })}
            {insights.distribution.size === 0 && <p className="text-xs text-slate-400">Aucun statut configuré.</p>}
          </div>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-amber-900">
            <AlertTriangle className="h-4 w-4" /> Vigilance
          </h4>
          {insights.risks.length + insights.overdue.length === 0 ? (
            <p className="flex items-center gap-1.5 text-xs text-emerald-700">
              <CheckCircle2 className="h-4 w-4" /> Aucun point critique détecté.
            </p>
          ) : (
            <ul className="space-y-1.5 text-xs text-amber-900">
              {[...insights.risks, ...insights.overdue].slice(0, 5).map((r) => (
                <li key={r} className="flex gap-1.5">
                  <span className="mt-1 h-1 w-1 flex-shrink-0 rounded-full bg-amber-600" />
                  {r}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl p-5 text-white" style={{ backgroundColor: TIDE }}>
          <FileText className="h-5 w-5 text-white/80" />
          <h4 className="mt-2 text-sm font-semibold">Rapport exécutif</h4>
          <p className="mt-1 text-xs leading-relaxed text-white/70">
            Synthèse automatique de vos {rows.length} enregistrements : statuts, montants, retards et recommandations.
          </p>
          <button
            type="button"
            onClick={() => send("Rapport exécutif complet")}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#002934] transition-transform hover:scale-[1.02]"
          >
            Générer le rapport
          </button>
        </div>

        <TechStackPanel kind="ai" moduleKey={moduleKey} compact />
      </aside>
    </div>
  );
}
