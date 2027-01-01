"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Box,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Layers,
  Sparkles,
  Building2,
  Ruler,
  HardHat,
  CheckCircle2,
  AlertTriangle,
  Maximize,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { TechStackPanel } from "./TechStackPanel";

const TIDE = "#002934";
const EMBER = "#b75928";

interface Building {
  id: string;
  label: string;
  gx: number;
  gy: number;
  w: number;
  d: number;
  h: number;
  progress: number;
  type: "tour" | "bloc" | "villa" | "chantier";
}

interface LayerState {
  structure: boolean;
  facades: boolean;
  mep: boolean;
  finishes: boolean;
}

function hashKey(key: string): number {
  let h = 0;
  for (let i = 0; i < key.length; i += 1) h = (h << 5) - h + key.charCodeAt(i);
  return Math.abs(h) + 11;
}

function makeBuildings(moduleKey: string): Building[] {
  const seed = hashKey(moduleKey);
  const rand = (n: number) => ((seed * (n + 3) * 2654435761) % 1000) / 1000;
  const isSite = moduleKey.includes("construction");
  const isBim = moduleKey.includes("bim");
  const isDesign = moduleKey.includes("design");
  const count = isBim ? 3 : 6;
  const list: Building[] = [];
  const slots = [
    { gx: -3, gy: -2 }, { gx: 0, gy: -2 }, { gx: 3, gy: -2 },
    { gx: -3, gy: 1 }, { gx: 0, gy: 1 }, { gx: 3, gy: 1 },
  ];
  for (let i = 0; i < count; i += 1) {
    const s = slots[i];
    const r = rand(i + 1);
    const h = isBim ? 5 + Math.floor(r * 5) : isDesign ? 2 + Math.floor(r * 4) : 1.5 + Math.floor(r * 3.5);
    list.push({
      id: `b-${i}`,
      label: isSite ? `Lot ${String.fromCharCode(65 + i)} — Chantier` : `Bâtiment ${String.fromCharCode(65 + i)}`,
      gx: s.gx,
      gy: s.gy,
      w: 1.7 + rand(i + 9) * 0.7,
      d: 1.7 + rand(i + 17) * 0.7,
      h,
      progress: isSite ? 25 + Math.floor(rand(i + 21) * 65) : 100,
      type: isSite ? "chantier" : h > 4.5 ? "tour" : h > 2.6 ? "bloc" : "villa",
    });
  }
  return list;
}

export function Module3DViewer({ moduleKey, moduleTitle }: { moduleKey: string; moduleTitle: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [yaw, setYaw] = useState(-0.62);
  const [zoom, setZoom] = useState(1);
  const [autoRotate, setAutoRotate] = useState(false);
  const [selected, setSelected] = useState<string>("b-0");
  const [layers, setLayers] = useState<LayerState>({ structure: true, facades: true, mep: true, finishes: true });
  const [renderMode, setRenderMode] = useState<"realiste" | "structure" | "blanc">("realiste");
  const [aiOpen, setAiOpen] = useState(false);

  const buildings = useMemo(() => makeBuildings(moduleKey), [moduleKey]);
  const selectedBuilding = buildings.find((b) => b.id === selected) ?? buildings[0];

  const metrics = useMemo(() => {
    const shon = buildings.reduce((sum, b) => sum + b.w * b.d * b.h * 220, 0);
    const volume = buildings.reduce((sum, b) => sum + b.w * b.d * b.h * 90, 0);
    const avgProgress = Math.round(buildings.reduce((s, b) => s + b.progress, 0) / buildings.length);
    const seed = hashKey(moduleKey);
    return {
      shon: Math.round(shon),
      volume: Math.round(volume),
      progress: avgProgress,
      clashes: 2 + (seed % 14),
      dpe: ["A", "B", "C"][seed % 3],
      elements: 1200 + (seed % 8800),
    };
  }, [buildings, moduleKey]);

  // Rotation auto
  useEffect(() => {
    if (!autoRotate) return;
    let raf = 0;
    const tick = () => {
      setYaw((y) => y + 0.004);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoRotate]);

  // Rendu canvas
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = wrap.clientWidth;
    const H = wrap.clientHeight;
    if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // Fond dégradé studio
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0b2a33");
    bg.addColorStop(1, "#07191e");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const S = 26 * zoom;
    const cx = W / 2;
    const cy = H * 0.66;
    const cos = Math.cos(yaw);
    const sin = Math.sin(yaw);

    const project = (x: number, y: number, z: number): [number, number] => {
      const rx = x * cos - y * sin;
      const ry = x * sin + y * cos;
      return [cx + (rx - ry) * 0.866 * S, cy + (rx + ry) * 0.5 * S - z * S * 0.62];
    };

    // Sol : grille
    ctx.strokeStyle = "rgba(255,255,255,0.07)";
    ctx.lineWidth = 1;
    for (let i = -8; i <= 8; i += 1) {
      const [x1, y1] = project(i, -8, 0);
      const [x2, y2] = project(i, 8, 0);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      const [x3, y3] = project(-8, i, 0);
      const [x4, y4] = project(8, i, 0);
      ctx.beginPath(); ctx.moveTo(x3, y3); ctx.lineTo(x4, y4); ctx.stroke();
    }
    // Dalle
    const slab: [number, number][] = [project(-5.2, -3.6, 0), project(5.2, -3.6, 0), project(5.2, 3.6, 0), project(-5.2, 3.6, 0)];
    ctx.beginPath();
    slab.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.stroke();

    type Face = { pts: [number, number][]; color: string; stroke?: string };
    const faces: Face[] = [];

    buildings.forEach((b) => {
      const x0 = b.gx - b.w / 2;
      const x1 = b.gx + b.w / 2;
      const y0 = b.gy - b.d / 2;
      const y1 = b.gy + b.d / 2;
      const builtH = b.type === "chantier" ? b.h * (b.progress / 100) : b.h;
      const z0 = 0;
      const z1 = Math.max(0.25, builtH);
      const sel = b.id === selected;

      const P = (x: number, y: number, z: number): [number, number] => project(x, y, z);
      const v = [
        P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0),
        P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1),
      ];

      // Faces visibles selon yaw (tri simple par profondeur moyenne)
      const depth = (b.gx + b.gy);
      const base = b.type === "tour" ? "#2f6b78" : b.type === "bloc" ? "#3d7d8a" : b.type === "villa" ? "#537179" : "#8a6a55";

      // Mode de rendu : réaliste (couches), structure (ossature) ou blanc (maquette).
      const faceColor = (kind: "front" | "side" | "top"): string => {
        if (renderMode === "blanc") {
          return kind === "front" ? "#e7edef" : kind === "side" ? "#cdd7da" : "#f7faf9";
        }
        if (renderMode === "structure") {
          return kind === "front" ? "#4a5559" : kind === "side" ? "#3c464a" : "#5a666b";
        }
        if (kind === "front") return layers.facades ? shade(base, -18) : layers.structure ? "#4a5559" : "transparent";
        if (kind === "side") return layers.facades ? shade(base, -34) : layers.structure ? "#3c464a" : "transparent";
        return layers.finishes ? shade(base, 18) : layers.structure ? "#5a666b" : "transparent";
      };

      // Face y1 (avant)
      faces.push({
        pts: [v[2], v[3], v[7], v[6]],
        color: faceColor("front"),
        stroke: sel ? EMBER : "rgba(255,255,255,0.25)",
      });
      // Face x1 (côté)
      faces.push({
        pts: [v[1], v[2], v[6], v[5]],
        color: faceColor("side"),
        stroke: sel ? EMBER : "rgba(255,255,255,0.2)",
      });
      // Toit / plancher
      faces.push({
        pts: [v[4], v[5], v[6], v[7]],
        color: faceColor("top"),
        stroke: sel ? EMBER : "rgba(255,255,255,0.3)",
      });

      // Lignes de niveaux (structure / façades)
      if (layers.structure || layers.facades) {
        const levels = Math.max(1, Math.round(z1 / 0.7));
        for (let l = 1; l < levels; l += 1) {
          const z = (z1 / levels) * l;
          const a = P(x0, y1, z);
          const bb = P(x1, y1, z);
          const c = P(x1, y1, z);
          const d = P(x1, y0, z);
          ctx.strokeStyle = sel ? "rgba(223,106,107,0.55)" : "rgba(255,255,255,0.22)";
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(bb[0], bb[1]); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.stroke();
        }
      }

      // Équipements MEP sur le toit
      if (layers.mep && z1 > 1) {
        const [mx, my] = P(b.gx, b.gy, z1 + 0.18);
        ctx.fillStyle = "#c9d2d5";
        ctx.fillRect(mx - 7, my - 5, 14, 9);
        ctx.strokeStyle = "rgba(0,0,0,0.3)";
        ctx.strokeRect(mx - 7, my - 5, 14, 9);
        const [vx, vy] = P(b.gx + 0.5, b.gy - 0.4, z1 + 0.3);
        ctx.beginPath(); ctx.arc(vx, vy, 3, 0, Math.PI * 2); ctx.fillStyle = "#8d8d8d"; ctx.fill();
      }

      // Grue pour chantier
      if (b.type === "chantier") {
        const [cx0, cy0] = P(b.gx - b.w / 2 - 0.4, b.gy, 0);
        const [cx1, cy1] = P(b.gx - b.w / 2 - 0.4, b.gy, b.h + 1.6);
        ctx.strokeStyle = EMBER;
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(cx0, cy0); ctx.lineTo(cx1, cy1); ctx.stroke();
        const [jx, jy] = P(b.gx + b.w / 2 + 1.6, b.gy, b.h + 1.6);
        ctx.beginPath(); ctx.moveTo(cx1, cy1); ctx.lineTo(jx, jy); ctx.stroke();
        ctx.lineWidth = 1;
      }

      // Étiquette
      const [lx, ly] = P(b.gx, b.gy, z1 + 0.55);
      ctx.font = "600 10px Inter, sans-serif";
      const label = b.label;
      const tw = ctx.measureText(label).width;
      ctx.fillStyle = sel ? EMBER : "rgba(7,25,30,0.82)";
      roundRect(ctx, lx - tw / 2 - 7, ly - 9, tw + 14, 17, 8);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, lx, ly);
      void depth;
    });

    // Tri des faces par profondeur (approximation : ordre d'ajout + tri surface)
    faces.sort((a, b) => faceDepth(b.pts) - faceDepth(a.pts));
    faces.forEach((f) => {
      ctx.beginPath();
      f.pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.fillStyle = f.color;
      ctx.fill();
      if (f.stroke) {
        ctx.strokeStyle = f.stroke;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    });
  }, [buildings, yaw, zoom, layers, selected, renderMode]);

  useEffect(() => {
    draw();
    const onResize = () => draw();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [draw]);

  // Drag rotation
  const drag = useRef<{ x: number; yaw: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    drag.current = { x: e.clientX, yaw };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    setYaw(drag.current.yaw + dx * 0.008);
  };
  const onPointerUp = () => {
    drag.current = null;
  };

  const toggleLayer = (k: keyof LayerState) => setLayers((l) => ({ ...l, [k]: !l[k] }));

  return (
    <>
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-4">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white xl:col-span-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
          <div className="flex items-center gap-2">
            <Box className="h-4 w-4" style={{ color: TIDE }} />
            <h3 className="text-sm font-semibold text-slate-900">Jumeau numérique 3D — {moduleTitle}</h3>
            <span className="rounded-full bg-[#002934]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#002934]">
              BIM · IFC · WebGL
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <IconBtn label="Zoom −" onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.12).toFixed(2)))}><ZoomOut className="h-4 w-4" /></IconBtn>
            <IconBtn label="Zoom +" onClick={() => setZoom((z) => Math.min(1.8, +(z + 0.12).toFixed(2)))}><ZoomIn className="h-4 w-4" /></IconBtn>
            <IconBtn label="Recentrer" onClick={() => { setZoom(1); setYaw(-0.62); }}><Maximize className="h-4 w-4" /></IconBtn>
            <button
              type="button"
              onClick={() => setAutoRotate((v) => !v)}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors",
                autoRotate ? "border-transparent text-white" : "border-slate-200 text-slate-600 hover:bg-slate-50"
              )}
              style={autoRotate ? { backgroundColor: TIDE } : undefined}
            >
              <RotateCw className={cn("h-4 w-4", autoRotate && "animate-spin")} />
              Rotation
            </button>
            <div className="ml-1 hidden items-center rounded-lg border border-slate-200 p-0.5 sm:inline-flex" role="group" aria-label="Mode de rendu">
              {([
                { k: "realiste", label: "Réaliste" },
                { k: "structure", label: "Structure" },
                { k: "blanc", label: "Maquette" },
              ] as const).map((mode) => (
                <button
                  key={mode.k}
                  type="button"
                  onClick={() => setRenderMode(mode.k)}
                  aria-pressed={renderMode === mode.k}
                  className={cn(
                    "rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition-colors",
                    renderMode === mode.k ? "text-white" : "text-slate-500 hover:bg-slate-50"
                  )}
                  style={renderMode === mode.k ? { backgroundColor: TIDE } : undefined}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div ref={wrapRef} className="relative h-[420px] w-full touch-none sm:h-[520px]">
          <canvas
            ref={canvasRef}
            className="h-full w-full cursor-grab active:cursor-grabbing"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            aria-label="Visualiseur 3D interactif, glisser pour pivoter"
          />
          <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-black/45 px-3 py-1.5 text-[11px] text-white/85 backdrop-blur-sm">
            Glisser pour pivoter · molette / boutons pour zoomer
          </div>
          <div className="absolute right-3 top-3 flex flex-col gap-1.5">
            {([
              { k: "structure", label: "Structure" },
              { k: "facades", label: "Façades" },
              { k: "mep", label: "CVC / MEP" },
              { k: "finishes", label: "Finitions" },
            ] as const).map((l) => (
              <button
                key={l.k}
                type="button"
                onClick={() => toggleLayer(l.k)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium backdrop-blur transition",
                  layers[l.k] ? "bg-white text-[#002934] shadow" : "bg-black/35 text-white/70"
                )}
              >
                <Layers className="h-3.5 w-3.5" />
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sélecteur bâtiments */}
        <div className="flex gap-2 overflow-x-auto border-t border-slate-100 px-4 py-3">
          {buildings.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setSelected(b.id)}
              className={cn(
                "flex flex-shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs transition",
                selected === b.id ? "border-transparent text-white" : "border-slate-200 bg-white text-slate-700 hover:border-[#002934]/40"
              )}
              style={selected === b.id ? { backgroundColor: TIDE } : undefined}
            >
              {b.type === "chantier" ? <HardHat className="h-4 w-4" /> : <Building2 className="h-4 w-4" />}
              <span>
                <span className="block font-semibold">{b.label}</span>
                <span className={cn("block text-[10px]", selected === b.id ? "text-white/70" : "text-slate-400")}>
                  {b.type === "chantier" ? `Avancement ${b.progress}%` : `R+${Math.max(1, Math.round(b.h / 1.1))} · ${Math.round(b.w * b.d * b.h * 220)} m²`}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Panneau IA / métriques */}
      <aside className="flex flex-col gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Ruler className="h-4 w-4" style={{ color: TIDE }} /> Maquette — {selectedBuilding.label}
          </h4>
          <dl className="mt-3 space-y-2.5 text-sm">
            <Metric label="Surface SHON totale" value={`${metrics.shon.toLocaleString("fr-FR")} m²`} />
            <Metric label="Volume bâti" value={`${metrics.volume.toLocaleString("fr-FR")} m³`} />
            <Metric label="Avancement global" value={`${metrics.progress} %`} />
            <Metric label="Éléments BIM" value={metrics.elements.toLocaleString("fr-FR")} />
            <Metric label="Conflits (clashs)" value={`${metrics.clashes} à traiter`} warn={metrics.clashes > 8} />
            <Metric label="Performance DPE" value={`Classe ${metrics.dpe}`} good />
          </dl>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full transition-all duration-700" style={{ width: `${metrics.progress}%`, backgroundColor: EMBER }} />
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500">Avancement physique mesuré par lots · mise à jour temps réel.</p>
        </div>

        <div className="rounded-2xl border border-[#002934]/15 bg-[#002934] p-5 text-white">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#e8a07a]" />
            <h4 className="text-sm font-semibold">Analyse IA du jumeau</h4>
          </div>
          {!aiOpen ? (
            <>
              <p className="mt-2 text-xs leading-relaxed text-white/75">
                Détection automatique des clashs structure/CVC, conformité PLU, métrés et simulation d&apos;avancement 4D.
              </p>
              <button
                type="button"
                onClick={() => setAiOpen(true)}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#002934] transition-transform hover:scale-[1.02]"
              >
                Lancer l&apos;analyse IA 3D
              </button>
            </>
          ) : (
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-white/85">
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-400" /> Structure conforme aux descentes de charge (Eurocode 2).</li>
              <li className="flex gap-2"><AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-400" /> {metrics.clashes} interférences réseau CVC / poutres en gaine technique.</li>
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-400" /> Emprise au sol et hauteur compatibles zone {selectedBuilding ? "UB" : "UA"} du PLU.</li>
              <li className="flex gap-2"><Sparkles className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#e8a07a]" /> Métré automatique : {metrics.shon.toLocaleString("fr-FR")} m² SHON · coût estimé {Math.round(metrics.shon * 1450 / 100000) / 10} M€.</li>
              <li className="flex gap-2"><HardHat className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#e8a07a]" /> Phasage 4D : gros œuvre terminé à {metrics.progress} %, second œuvre prioritaire.</li>
            </ul>
          )}
        </div>
      </aside>
    </div>
    <TechStackPanel kind="bim" moduleKey={moduleKey} />
    </>
  );
}

function Metric({ label, value, warn, good }: { label: string; value: string; warn?: boolean; good?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-slate-50 pb-2">
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd
        className={cn(
          "text-xs font-bold",
          warn ? "text-amber-600" : good ? "text-emerald-600" : "text-slate-900"
        )}
      >
        {value}
      </dd>
    </div>
  );
}

function IconBtn({ children, label, onClick }: { children: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50"
    >
      {children}
    </button>
  );
}

function shade(hex: string, percent: number): string {
  const n = hex.replace("#", "");
  const num = parseInt(n.length === 3 ? n.split("").map((c) => c + c).join("") : n, 16);
  let r = (num >> 16) & 255;
  let g = (num >> 8) & 255;
  let b = num & 255;
  const t = percent < 0 ? 0 : 255;
  const p = Math.abs(percent) / 100;
  r = Math.round((t - r) * p) + r;
  g = Math.round((t - g) * p) + g;
  b = Math.round((t - b) * p) + b;
  return `rgb(${r},${g},${b})`;
}

function faceDepth(pts: [number, number][]): number {
  return pts.reduce((s, p) => s + p[1], 0) / pts.length;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
