import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tmpDir = path.join(root, ".tmp-saas-html");

function compileConfig() {
  fs.rmSync(tmpDir, { recursive: true, force: true });
  fs.mkdirSync(tmpDir, { recursive: true });
  const tsc = path.join(root, "node_modules", "typescript", "bin", "tsc");
  const files = [
    "src/config/capabilities-types.ts",
    "src/config/capabilities-land-finance.ts",
    "src/config/capabilities-planning-construction.ts",
    "src/config/capabilities-sales-ops.ts",
    "src/config/capabilities-docs-analytics-admin.ts",
    "src/config/module-capabilities.ts",
    "src/config/module-workspace.ts",
  ];
  execFileSync(process.execPath, [
    tsc,
    ...files,
    "--outDir", tmpDir,
    "--module", "commonjs",
    "--target", "es2022",
    "--moduleResolution", "node",
    "--skipLibCheck",
    "--esModuleInterop",
    "--ignoreConfig",
    "--ignoreDeprecations",
    "6.0",
  ], { cwd: root, stdio: "inherit" });
}

compileConfig();
const require = createRequire(import.meta.url);
const caps = require(path.join(tmpDir, "module-capabilities.js")).MODULE_CAPABILITIES;
const workspace = require(path.join(tmpDir, "module-workspace.js")).WORKSPACE_MODULES;

const HAS_3D = new Set(["land-parcels", "land-zoning", "planning-master", "planning-design", "planning-bim", "construction-site", "management-assets"]);
const HAS_MAP = new Set(["land-parcels", "land-acquisition", "land-zoning", "planning-master", "planning-permits", "planning-design", "planning-bim", "construction-site", "sales-reservations", "management-assets", "management-leases", "management-maintenance"]);

const CATEGORY_LABELS = {
  land: "Foncier & Terrain",
  finance: "Finance & Fiscalité",
  planning: "Planification & Conception",
  construction: "Construction & Chantier",
  sales: "Commercial & Vente",
  management: "Gestion & Patrimoine",
  analytics: "Analytics & Pilotage",
};

const moduleOrder = Object.keys(caps);
const modules = moduleOrder.map((key) => {
  const cap = caps[key];
  const ws = workspace[key];
  // Aucune donnée de démonstration embarquée : le registre démarre vide,
  // l'utilisateur crée ses enregistrements (persistés en localStorage).
  const columns = ws
    ? ws.columns.map((c) => c.label)
    : cap.records?.columns || ["Référence", "Libellé", "Statut"];
  return {
    key,
    title: cap.title,
    subtitle: cap.subtitle,
    category: cap.category,
    categoryLabel: CATEGORY_LABELS[cap.category] || cap.category,
    competitors: cap.competitors,
    features: cap.features,
    workflow: cap.workflow,
    automations: cap.automations,
    documents: cap.documents,
    connectors: cap.connectors,
    columns,
    rows: [],
    has3d: HAS_3D.has(key),
    hasMap: HAS_MAP.has(key),
  };
});

const dataJson = JSON.stringify({ modules, categories: CATEGORY_LABELS, generatedAt: new Date().toISOString() }).replace(/</g, "\\u003c");

const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>REOS ONE — SaaS complet (HTML autonome)</title>
<style>
:root{--bg:#f6f7f9;--panel:#ffffff;--ink:#0f172a;--muted:#64748b;--line:#e2e8f0;--teal:#002934;--teal2:#0e9aa7;--orange:#b75928;--green:#059669;--red:#dc2626;--amber:#d97706;--sky:#0284c7}
*{box-sizing:border-box}
html,body{margin:0;padding:0;height:100%;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;background:var(--bg);color:var(--ink)}
button,input,select,textarea{font:inherit}
button{cursor:pointer}
.app{display:flex;min-height:100vh}
.sidebar{width:280px;flex-shrink:0;background:var(--teal);color:#e2e8f0;display:flex;flex-direction:column;position:sticky;top:0;height:100vh;overflow:auto}
.sidebar .brand{padding:20px 18px 14px;border-bottom:1px solid rgba(255,255,255,.08)}
.sidebar .brand b{font-size:20px;color:#fff;letter-spacing:-.02em}
.sidebar .brand small{display:block;color:#94a3b8;margin-top:3px;font-size:11px}
.side-search{margin:12px;position:relative}
.side-search input{width:100%;padding:9px 10px 9px 30px;border-radius:8px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.06);color:#fff;font-size:13px;outline:none}
.side-search input::placeholder{color:#94a3b8}
.side-search span{position:absolute;left:10px;top:8px;color:#94a3b8;font-size:13px}
.nav-group-label{padding:12px 18px 6px;font-size:10px;text-transform:uppercase;letter-spacing:.12em;color:#94a3b8;font-weight:700}
.nav-item{display:flex;align-items:center;gap:10px;padding:9px 18px;color:#cbd5e1;text-decoration:none;font-size:13px;border-left:3px solid transparent}
.nav-item:hover{background:rgba(255,255,255,.06);color:#fff}
.nav-item.active{background:rgba(14,154,167,.2);border-left-color:#e8a07a;color:#fff;font-weight:600}
.nav-dot{width:22px;height:22px;border-radius:6px;background:rgba(255,255,255,.1);display:inline-flex;align-items:center;justify-content:center;font-size:12px;flex-shrink:0}
.side-foot{padding:14px 18px;margin-top:auto;font-size:11px;color:#94a3b8;border-top:1px solid rgba(255,255,255,.08)}
.main{flex:1;min-width:0;display:flex;flex-direction:column}
.topbar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 24px;background:#fff;border-bottom:1px solid var(--line);position:sticky;top:0;z-index:20;flex-wrap:wrap}
.topbar .crumb{font-size:13px;color:var(--muted)}
.topbar .crumb b{color:var(--ink)}
.top-actions{display:flex;gap:8px;flex-wrap:wrap}
.btn{border:1px solid var(--line);background:#fff;color:#334155;border-radius:8px;padding:8px 12px;font-size:12px;font-weight:600;display:inline-flex;align-items:center;gap:6px}
.btn:hover{background:#f8fafc}
.btn.primary{background:var(--teal);border-color:var(--teal);color:#fff}
.btn.primary:hover{background:#06414f}
.btn.danger{background:var(--red);border-color:var(--red);color:#fff}
.btn.ghost{background:transparent}
.btn.sm{padding:5px 9px;font-size:11px}
.content{padding:24px;max-width:1500px;width:100%;margin:0 auto}
.hero{background:linear-gradient(120deg,var(--teal),#0a4a5a);color:#fff;border-radius:18px;padding:26px;display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap;align-items:flex-start}
.hero h1{margin:0;font-size:26px;letter-spacing:-.02em}
.hero p{margin:8px 0 0;color:#cbd5e1;max-width:720px;line-height:1.5;font-size:14px}
.chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
.chip{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:999px;font-size:11px;font-weight:600;background:rgba(255,255,255,.12);color:#fff}
.chip.light{background:#f1f5f9;color:#334155}
.cards{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));margin-top:18px}
.card{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:16px;box-shadow:0 1px 2px rgba(15,23,42,.03)}
.card h3{margin:0;font-size:13px;color:var(--muted);font-weight:600;text-transform:uppercase;letter-spacing:.06em}
.kpi{font-size:26px;font-weight:800;margin-top:6px;letter-spacing:-.02em}
.delta{font-size:12px;font-weight:600;margin-top:4px;color:var(--muted)}
.delta.up{color:var(--green)}.delta.down{color:var(--red)}
.tabs{display:flex;gap:4px;overflow-x:auto;border-bottom:1px solid var(--line);margin:20px 0 0;padding-bottom:0}
.tab{border:0;background:transparent;border-bottom:2px solid transparent;padding:10px 12px;font-size:13px;font-weight:600;color:var(--muted);white-space:nowrap;border-radius:8px 8px 0 0}
.tab:hover{color:var(--ink);background:#eef2f6}
.tab.active{color:var(--teal);border-bottom-color:var(--orange);background:#fff}
.panel{background:#fff;border:1px solid var(--line);border-top:0;border-radius:0 0 14px 14px;padding:18px}
.panel h2{font-size:16px;margin:0 0 12px}
.toolbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin-bottom:12px}
.toolbar-left{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.input,.select{border:1px solid var(--line);border-radius:8px;padding:8px 10px;font-size:13px;background:#fff;color:var(--ink);outline:none}
.input:focus,.select:focus{border-color:var(--teal2);box-shadow:0 0 0 3px rgba(14,154,167,.15)}
.table-wrap{overflow-x:auto;border:1px solid var(--line);border-radius:10px}
table{width:100%;border-collapse:collapse;font-size:13px;min-width:640px}
th{background:#f8fafc;color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.06em;text-align:left;padding:10px;border-bottom:1px solid var(--line)}
td{padding:10px;border-bottom:1px solid #f1f5f9;color:#334155}
tr:last-child td{border-bottom:0}
tbody tr:hover{background:#f8fafc}
td.actions{text-align:right;white-space:nowrap}
.feat-grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(300px,1fr))}
.feat-group{border:1px solid var(--line);border-radius:12px;padding:14px;background:#f8fafc}
.feat-group h3{margin:0 0 10px;font-size:13px;color:var(--teal)}
.feat-group ul{margin:0;padding:0;list-style:none;display:grid;gap:8px}
.feat-group li{font-size:13px;color:#334155;display:flex;gap:8px;line-height:1.4}
.feat-group li:before{content:"✓";color:var(--green);font-weight:800}
.alert{display:flex;gap:10px;padding:11px 13px;border-radius:10px;font-size:13px;margin-bottom:8px;border:1px solid}
.alert.critical{background:#fef2f2;border-color:#fecaca;color:#991b1b}
.alert.warning{background:#fffbeb;border-color:#fde68a;color:#92400e}
.alert.info{background:#f0f9ff;border-color:#bae6fd;color:#075985}
.step{display:flex;justify-content:space-between;align-items:center;gap:12px;border:1px solid var(--line);border-radius:10px;padding:12px;margin-bottom:8px;background:#fff;text-align:left;width:100%}
.step.done{background:#ecfdf5;border-color:#a7f3d0}
.step small{display:block;color:var(--muted);margin-top:2px;font-size:11px}
.progress{height:8px;background:#e2e8f0;border-radius:999px;overflow:hidden;margin:8px 0 14px}
.progress>div{height:100%;background:var(--teal2);transition:width .25s}
.switch{border:1px solid var(--line);background:#f8fafc;border-radius:8px;padding:6px 10px;font-size:11px;font-weight:700;color:#475569}
.switch.on{border-color:#a7f3d0;background:#ecfdf5;color:#047857}
.doc-card{border:1px solid var(--line);border-radius:12px;padding:14px;display:flex;flex-direction:column;justify-content:space-between;background:#fff}
.doc-card h3{margin:0;font-size:13px}
.badge{display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border-radius:999px;font-size:10px;font-weight:700;border:1px solid}
.badge.green{background:#ecfdf5;color:#047857;border-color:#a7f3d0}
.badge.red{background:#fef2f2;color:#b91c1c;border-color:#fecaca}
.badge.amber{background:#fffbeb;color:#92400e;border-color:#fde68a}
.badge.sky{background:#f0f9ff;color:#075985;border-color:#bae6fd}
.badge.slate{background:#f1f5f9;color:#475569;border-color:#e2e8f0}
.module-grid{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));margin-top:16px}
.mod-card{border:1px solid var(--line);border-radius:14px;background:#fff;padding:16px;text-align:left;transition:.15s;display:flex;flex-direction:column;gap:8px}
.mod-card:hover{border-color:var(--teal2);transform:translateY(-2px);box-shadow:0 8px 24px rgba(2,41,52,.08)}
.mod-card h3{margin:0;font-size:14px;color:var(--ink)}
.mod-card p{margin:0;font-size:12px;color:var(--muted);line-height:1.45}
.mod-icon{width:36px;height:36px;border-radius:10px;background:var(--teal);color:#e8a07a;display:flex;align-items:center;justify-content:center;font-size:16px}
.section-title{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:22px 0 4px}
.section-title h2{margin:0;font-size:17px}
.chat{display:flex;flex-direction:column;gap:10px;max-height:420px;overflow:auto;padding:14px;background:#f8fafc;border:1px solid var(--line);border-radius:12px}
.msg{max-width:85%;padding:10px 12px;border-radius:12px;font-size:13px;line-height:1.45;white-space:pre-wrap}
.msg.user{align-self:flex-end;background:var(--teal);color:#fff;border-bottom-right-radius:3px}
.msg.bot{align-self:flex-start;background:#fff;border:1px solid var(--line);border-bottom-left-radius:3px}
.suggest{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.suggest button{border:1px solid var(--line);background:#fff;border-radius:999px;padding:5px 10px;font-size:11px;color:#334155}
.viz{position:relative;height:300px;border-radius:12px;overflow:hidden;background:linear-gradient(180deg,#dbeafe,#bfdbfe);border:1px solid var(--line)}
.viz .grid{position:absolute;inset:0;background-image:linear-gradient(rgba(2,41,52,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(2,41,52,.08) 1px,transparent 1px);background-size:40px 40px}
.viz svg{position:absolute;inset:0;width:100%;height:100%}
.legend{display:flex;gap:12px;flex-wrap:wrap;font-size:11px;color:#475569;margin-top:8px}
.modal-back{position:fixed;inset:0;background:rgba(2,6,23,.5);display:flex;align-items:center;justify-content:center;padding:16px;z-index:60}
.modal{background:#fff;border-radius:16px;max-width:640px;width:100%;max-height:90vh;overflow:auto;padding:20px;box-shadow:0 24px 64px rgba(0,0,0,.25)}
.modal h3{margin:0 0 12px;font-size:17px}
.form-row{display:grid;gap:6px;margin-bottom:12px}
.form-row label{font-size:12px;font-weight:600;color:#475569}
.form-row input,.form-row select,.form-row textarea{border:1px solid var(--line);border-radius:8px;padding:9px 10px;font-size:13px}
.modal-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:14px;border-top:1px solid var(--line);padding-top:12px}
.toast{position:fixed;right:18px;bottom:18px;background:#fff;border:1px solid #a7f3d0;border-left:4px solid var(--green);padding:11px 14px;border-radius:10px;font-size:13px;font-weight:600;box-shadow:0 10px 30px rgba(0,0,0,.12);z-index:80}
.empty{padding:30px;text-align:center;color:var(--muted);font-size:13px}
.log{display:flex;justify-content:space-between;gap:12px;border:1px solid #f1f5f9;background:#f8fafc;border-radius:8px;padding:8px 10px;font-size:12px;color:#475569;margin-bottom:6px}
@media(max-width:900px){.sidebar{position:fixed;left:-280px;z-index:70;transition:left .2s}.sidebar.open{left:0}.app.menu-open .scrim{display:block}.scrim{position:fixed;inset:0;background:rgba(2,6,23,.45);z-index:65;display:none}.menu-btn{display:inline-flex!important}.content{padding:14px}.hero{padding:18px}}
.menu-btn{display:none}
</style>
</head>
<body>
<div class="app" id="app">
  <aside class="sidebar" id="sidebar">
    <div class="brand"><b>REOS <span style="color:#5eead4">ONE</span></b><small>SaaS immobilier &amp; construction — HTML autonome</small></div>
    <div class="side-search"><span>⌕</span><input id="navSearch" placeholder="Rechercher un module…" aria-label="Rechercher un module"></div>
    <nav id="nav"></nav>
    <div class="side-foot">31 modules · 100 % local (localStorage)<br>Aucune donnée envoyée en ligne.</div>
  </aside>
  <div class="scrim" id="scrim"></div>
  <div class="main">
    <div class="topbar">
      <div style="display:flex;align-items:center;gap:10px">
        <button class="btn sm menu-btn" id="menuBtn" aria-label="Menu">☰</button>
        <div class="crumb" id="crumb">Tableau de bord</div>
      </div>
      <div class="top-actions">
        <button class="btn sm" id="btnExportAll">Exporter JSON</button>
        <button class="btn sm" id="btnImportAll">Importer JSON</button>
        <input type="file" id="fileImport" accept="application/json" style="display:none">
        <button class="btn sm" id="btnResetAll">Réinitialiser</button>
      </div>
    </div>
    <main class="content" id="content"></main>
  </div>
</div>
<div id="modalRoot"></div>
<div id="toastRoot"></div>
<script>
const DATA = ${dataJson};
const CATS = DATA.categories;
const CAT_ICONS = {land:"🗺️",finance:"€",planning:"📐",construction:"🏗️",sales:"📈",management:"🏢",analytics:"📊"};
const state = { module: null, tab: "overview", navQuery: "", modal: null };
const KEY = "reos-one:html:v2";
function loadAll(){ try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch { return {}; } }
function saveAll(v){ try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} }
function modStore(key){ const all = loadAll(); if(!all[key]) all[key] = {}; return all[key]; }
function updateMod(key, patch){ const all = loadAll(); all[key] = Object.assign({}, all[key] || {}, patch); saveAll(all); }
function esc(v){ return String(v == null ? "" : v).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function fmtNum(v){ const n = typeof v === "number" ? v : Number(String(v).replace(/[^0-9,.-]/g,"").replace(",",".")); if(isNaN(n)) return String(v == null ? "" : v); return n.toLocaleString("fr-FR", {maximumFractionDigits: 1}); }
function toast(msg){ const root = document.getElementById("toastRoot"); root.innerHTML = '<div class="toast">✓ ' + esc(msg) + '</div>'; setTimeout(function(){ root.innerHTML = ""; }, 2600); }
function log(key, action){ const st = modStore(key); const j = st.journal || []; j.unshift({at: new Date().toISOString(), action: action}); updateMod(key, {journal: j.slice(0,60)}); }
function getRows(m){ const st = modStore(m.key); return Array.isArray(st.rows) ? st.rows : m.rows.map(function(r){ return r.slice(); }); }
function setRows(m, rows){ updateMod(m.key, {rows: rows}); }
function getSteps(m){ return modStore(m.key).steps || []; }
function getAutos(m){ return modStore(m.key).autos || []; }
function getConnectors(m){ return modStore(m.key).connectors || []; }
function getJournal(m){ return modStore(m.key).journal || []; }
function isNumericCol(label){ return /\\(€\\)|€|%|m²|montant|surface|budget|solde|base ht|tva|valeur|coût|prix|quantité|score|loyer|encours/i.test(String(label)); }
function isRateCol(label){ return /%|avancement/i.test(String(label)); }
function colNumber(v){ if(typeof v === "number") return v; const n = Number(String(v).replace(/\\s/g,"").replace(",", ".").replace(/[^0-9.\\-]/g,"")); return isNaN(n) ? null : n; }
function computeKpis(m){
  const rows = getRows(m);
  const kpis = [{label:"Enregistrements", value:String(rows.length), delta: rows.length ? "Données du module" : "Aucune donnée", trend:"flat"}];
  let added = 0;
  m.columns.forEach(function(c, i){
    if(added >= 2 || !isNumericCol(c)) return;
    const vals = rows.map(function(r){ return colNumber(r[i]); }).filter(function(n){ return n !== null; });
    const rate = isRateCol(c);
    let value = "—", delta = "Aucune valeur";
    if(vals.length){
      const agg = rate ? vals.reduce(function(a,b){ return a+b; },0)/vals.length : vals.reduce(function(a,b){ return a+b; },0);
      const suffix = String(c).includes("€") ? " €" : String(c).includes("%") ? " %" : String(c).includes("m²") ? " m²" : "";
      value = fmtNum(agg) + suffix;
      delta = vals.length + " valeur(s)";
    }
    kpis.push({label: rate ? c + " (moy.)" : c + " (total)", value: value, delta: delta, trend:"flat"});
    added++;
  });
  const si = m.columns.findIndex(function(c){ return /statut|priorit|niveau|état/i.test(c); });
  if(si >= 0 && rows.length){
    const counts = {};
    rows.forEach(function(r){ const v = String(r[si] == null ? "" : r[si]).trim(); if(v) counts[v] = (counts[v]||0)+1; });
    let top = null;
    Object.keys(counts).forEach(function(k){ if(!top || counts[k] > top.count) top = {label:k, count:counts[k]}; });
    if(top) kpis.push({label:"Statut principal", value: top.count + " · " + top.label, delta: Object.keys(counts).length + " statut(s)", trend:"flat"});
  } else {
    kpis.push({label:"Statut principal", value:"—", delta:"Aucun statut", trend:"flat"});
  }
  return kpis.slice(0,4);
}
const RISK_RE = /(retard|impay|refus|critique|anomal|erreur|bloqu|annul|suspend|non conforme|dépass|expir|échue|échu|alerte|incident|défaut)/i;
const CRIT_RE = /(critique|impay|refus|bloqu|annul|suspend|non conforme|expir)/i;
function computeAlerts(m){
  const rows = getRows(m);
  const out = [];
  const seen = {};
  rows.forEach(function(r){
    const ref = String(r[0] == null ? "" : r[0]).trim();
    r.forEach(function(cell, i){
      const text = String(cell == null ? "" : cell).trim();
      if(!text || !RISK_RE.test(text)) return;
      const col = m.columns[i] || ("Champ " + (i+1));
      const key = ref + "|" + col + "|" + text;
      if(seen[key]) return;
      seen[key] = 1;
      out.push({level: CRIT_RE.test(text) ? "critical" : "warning", text: (ref ? "« " + ref + " » — " : "") + col + " : " + text});
    });
  });
  if(!out.length) return rows.length
    ? [{level:"info", text:"Aucune alerte détectée sur les données actuelles."}]
    : [{level:"info", text:"Aucune donnée pour le moment. Créez un enregistrement pour générer indicateurs et alertes."}];
  return out.slice(0,8);
}
function kpiCardsHtml(kpis){ return '<div class="cards">' + kpis.map(function(k){ return '<div class="card"><h3>' + esc(k.label) + '</h3><div class="kpi">' + esc(k.value) + '</div><div class="delta ' + k.trend + '">' + esc(k.delta) + '</div></div>'; }).join("") + '</div>'; }
function alertsHtml(alerts){ return alerts.map(function(a){ return '<div class="alert ' + a.level + '">' + (a.level === "critical" ? "⛔" : a.level === "warning" ? "⚠️" : "ℹ️") + " " + esc(a.text) + '</div>'; }).join(""); }
function findModule(key){ return DATA.modules.find(function(m){ return m.key === key; }); }
function toneFor(val){ const s = String(val).toLowerCase(); if(/(retard|refus|critique|erreur|impay|anomalie|alert|non conforme|bloqu|annul|dépass|suspend)/.test(s)) return "red"; if(/(pay|valid|termin|conforme|accord|livr|sold|sign|actif|ok|résolu|clôtur|connue)/.test(s)) return "green"; if(/(cours|instruction|analys|brouillon|prépar|planifi|envoy|option|réserv|essai|invit|négoci|due diligence|prospect|à )/.test(s)) return "amber"; return "sky"; }
function navRender(){
  const q = state.navQuery.trim().toLowerCase();
  const nav = document.getElementById("nav");
  let html = '<a class="nav-item ' + (state.module ? "" : "active") + '" href="#home"><span class="nav-dot">⌂</span>Tableau de bord</a>';
  const groups = {};
  DATA.modules.forEach(function(m){ if(q && !(m.title + " " + m.subtitle + " " + m.key).toLowerCase().includes(q)) return; (groups[m.category] = groups[m.category] || []).push(m); });
  Object.keys(CATS).forEach(function(cat){
    if(!groups[cat]) return;
    html += '<div class="nav-group-label">' + esc(CATS[cat]) + '</div>';
    groups[cat].forEach(function(m){
      html += '<a class="nav-item ' + (state.module && state.module.key === m.key ? "active" : "") + '" href="#' + m.key + '"><span class="nav-dot">' + (CAT_ICONS[m.category] || "•") + '</span>' + esc(m.title) + '</a>';
    });
  });
  nav.innerHTML = html;
}
function renderHome(){
  state.module = null; state.tab = "overview";
  document.getElementById("crumb").innerHTML = '<b>Tableau de bord</b> · 31 modules';
  const totalFeatures = DATA.modules.reduce(function(s,m){ return s + m.features.reduce(function(a,g){ return a + g.items.length; },0); }, 0);
  const totalAutos = DATA.modules.reduce(function(s,m){ return s + m.automations.length; },0);
  const totalDocs = DATA.modules.reduce(function(s,m){ return s + m.documents.length; },0);
  const c = document.getElementById("content");
  let html = '<section class="hero"><div><h1>REOS ONE — SaaS immobilier &amp; construction</h1><p>31 modules complets couvrant le cycle de vie immobilier : foncier, finance, planification, BIM, chantier, commercial, gestion locative, GED, analytics et administration. Chaque module inclut registre métier, workflow, automatisations, documents, connecteurs, IA et outils 3D/carte.</p><div class="chips"><span class="chip">31 modules</span><span class="chip">' + totalFeatures + ' fonctionnalités</span><span class="chip">' + totalAutos + ' automatisations</span><span class="chip">' + totalDocs + ' modèles de documents</span></div></div></section>';
  Object.keys(CATS).forEach(function(cat){
    const mods = DATA.modules.filter(function(m){ return m.category === cat; });
    if(!mods.length) return;
    html += '<div class="section-title"><h2>' + (CAT_ICONS[cat] || "•") + ' ' + esc(CATS[cat]) + '</h2><span class="chip light">' + mods.length + ' modules</span></div>';
    html += '<div class="module-grid">';
    mods.forEach(function(m){
      const rows = getRows(m);
      const feat = m.features.reduce(function(a,g){ return a + g.items.length; },0);
      html += '<button class="mod-card" data-open="' + m.key + '"><div style="display:flex;align-items:center;gap:10px"><span class="mod-icon">' + (CAT_ICONS[m.category] || "•") + '</span><span class="badge slate">' + rows.length + ' enregistrements</span>' + (m.has3d ? '<span class="badge sky">3D</span>' : '') + (m.hasMap ? '<span class="badge green">Carte</span>' : '') + '</div><h3>' + esc(m.title) + '</h3><p>' + esc(m.subtitle) + '</p><p><b>' + feat + ' fonctionnalités</b> · ' + m.workflow.length + ' étapes · ' + m.automations.length + ' automatisations</p></button>';
    });
    html += '</div>';
  });
  c.innerHTML = html;
  c.querySelectorAll("[data-open]").forEach(function(b){ b.onclick = function(){ location.hash = b.getAttribute("data-open"); }; });
}
function renderModule(m){
  state.module = m;
  document.getElementById("crumb").innerHTML = '<span style="cursor:pointer" id="crumbHome">Tableau de bord</span> · <b>' + esc(m.title) + '</b>';
  const ch = document.getElementById("crumbHome"); if(ch) ch.onclick = function(){ location.hash = "#home"; };
  const rows = getRows(m);
  const tabs = [["overview","Vue d'ensemble"],["registry","Registre (" + rows.length + ")"],["features","Fonctionnalités"],["workflow","Workflow"],["pilotage","Pilotage"],["automations","Automatisations"],["documents","Documents"],["connectors","Connecteurs"],["ai","Assistant IA"]];
  if(m.hasMap) tabs.push(["map","Cartographie"]);
  if(m.has3d) tabs.push(["3d","Vue 3D / BIM"]);
  tabs.push(["journal","Journal"]);
  const c = document.getElementById("content");
  let html = '<section class="hero"><div><h1>' + esc(m.title) + '</h1><p>' + esc(m.subtitle) + '</p><div class="chips"><span class="chip">' + esc(m.categoryLabel) + '</span><span class="chip">' + m.features.reduce(function(a,g){ return a + g.items.length; },0) + ' fonctionnalités</span><span class="chip">' + m.competitors.length + ' références marché</span>' + (m.has3d ? '<span class="chip">3D / BIM</span>' : '') + (m.hasMap ? '<span class="chip">Cartographie</span>' : '') + '</div></div><div><button class="btn" id="btnBack">← Tous les modules</button></div></section>';
  html += '<div class="tabs" role="tablist">' + tabs.map(function(t){ return '<button class="tab ' + (state.tab === t[0] ? "active" : "") + '" data-tab="' + t[0] + '">' + esc(t[1]) + '</button>'; }).join("") + '</div><div class="panel" id="tabPanel"></div>';
  c.innerHTML = html;
  c.querySelectorAll("[data-tab]").forEach(function(b){ b.onclick = function(){ state.tab = b.getAttribute("data-tab"); renderModule(m); }; });
  document.getElementById("btnBack").onclick = function(){ location.hash = "#home"; };
  renderTab(m);
}
function renderTab(m){
  const p = document.getElementById("tabPanel");
  const rows = getRows(m);
  const st = modStore(m.key);
  if(state.tab === "overview"){
    let html = kpiCardsHtml(computeKpis(m));
    html += '<div style="margin-top:18px"><h2>Alertes &amp; points de vigilance</h2>' + alertsHtml(computeAlerts(m)) + '</div>';
    html += '<div class="feat-grid" style="margin-top:8px"><div class="feat-group"><h3>Parité fonctionnelle (références marché)</h3><ul>' + m.competitors.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join("") + '</ul></div><div class="feat-group"><h3>Données du module</h3><ul><li>' + rows.length + ' enregistrements dans le registre</li><li>' + m.workflow.length + ' étapes de workflow</li><li>' + m.automations.length + ' automatisations disponibles</li><li>' + m.connectors.length + ' connecteurs d\\'intégration</li><li>' + m.documents.length + ' modèles de documents</li></ul></div></div>';
    p.innerHTML = html;
  } else if(state.tab === "registry"){
    const q = st.search || ""; const sf = st.statusFilter || "all";
    const cols = m.columns;
    const statusIdx = cols.findIndex(function(c){ return /statut|priorit|niveau|état/i.test(c); });
    const statuses = statusIdx >= 0 ? Array.from(new Set(rows.map(function(r){ return r[statusIdx]; }))) : [];
    const filtered = rows.filter(function(r){ if(sf !== "all" && statusIdx >= 0 && String(r[statusIdx]) !== sf) return false; if(!q) return true; return r.some(function(v){ return String(v).toLowerCase().includes(q.toLowerCase()); }); });
    let html = '<div class="toolbar"><div class="toolbar-left"><input class="input" id="regSearch" placeholder="Rechercher…" value="' + esc(q) + '">' + (statusIdx >= 0 ? '<select class="select" id="regStatus"><option value="all">Tous les statuts</option>' + statuses.map(function(s){ return '<option ' + (sf === String(s) ? "selected" : "") + ' value="' + esc(s) + '">' + esc(s) + '</option>'; }).join("") + '</select>' : '') + '</div><div class="toolbar-left"><button class="btn" id="btnCsv">Exporter CSV</button><button class="btn" id="btnResetMod">Vider le registre</button><button class="btn primary" id="btnAdd">+ Nouveau</button></div></div>';
    html += '<div class="table-wrap"><table><thead><tr>' + cols.map(function(c){ return '<th>' + esc(c) + '</th>'; }).join("") + '<th style="text-align:right">Actions</th></tr></thead><tbody>';
    if(!filtered.length) html += '<tr><td colspan="' + (cols.length + 1) + '"><div class="empty">Aucun enregistrement trouvé.</div></td></tr>';
    filtered.forEach(function(r){
      const realIdx = rows.indexOf(r);
      html += '<tr>' + r.map(function(v, i){ const isStatus = /statut|priorit|niveau|état/i.test(cols[i]); return '<td>' + (isStatus ? '<span class="badge ' + toneFor(v) + '">' + esc(v) + '</span>' : esc(typeof v === "number" ? fmtNum(v) : v)) + '</td>'; }).join("") + '<td class="actions"><button class="btn sm" data-edit="' + realIdx + '">Modifier</button> <button class="btn sm" data-del="' + realIdx + '">Suppr.</button></td></tr>';
    });
    html += '</tbody></table></div><p style="font-size:12px;color:#64748b;margin:10px 0 0">' + filtered.length + ' sur ' + rows.length + ' enregistrements · enregistrement automatique dans ce navigateur.</p>';
    p.innerHTML = html;
    const searchEl = document.getElementById("regSearch");
    if(searchEl){ searchEl.oninput = function(){ updateMod(m.key, {search: searchEl.value}); renderTab(m); const el = document.getElementById("regSearch"); if(el){ el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }; }
    const statusEl = document.getElementById("regStatus");
    if(statusEl){ statusEl.onchange = function(){ updateMod(m.key, {statusFilter: statusEl.value}); renderTab(m); }; }
    document.getElementById("btnAdd").onclick = function(){ openRowModal(m, null); };
    document.getElementById("btnCsv").onclick = function(){ exportCsv(m, filtered); };
    document.getElementById("btnResetMod").onclick = function(){ if(confirm("Vider tous les enregistrements de ce module ? Cette action est irréversible.")){ updateMod(m.key, {rows: [], journal: []}); toast("Registre vidé"); renderModule(m); } };
    p.querySelectorAll("[data-edit]").forEach(function(b){ b.onclick = function(){ openRowModal(m, Number(b.getAttribute("data-edit"))); }; });
    p.querySelectorAll("[data-del]").forEach(function(b){ b.onclick = function(){ const i = Number(b.getAttribute("data-del")); if(confirm("Supprimer cet enregistrement ?")){ const next = rows.slice(); const removed = next.splice(i,1)[0]; setRows(m, next); log(m.key, "Suppression : " + (removed ? removed[0] : "")); toast("Enregistrement supprimé"); renderModule(m); } }; });
  } else if(state.tab === "features"){
    let html = '<div class="toolbar"><input class="input" id="featSearch" placeholder="Rechercher une fonctionnalité…" value="' + esc(st.featSearch || "") + '"><span style="font-size:12px;color:#64748b">Références : ' + esc(m.competitors.join(" · ")) + '</span></div><div class="feat-grid" id="featGrid"></div>';
    p.innerHTML = html;
    function paintFeatures(){
      const q = (modStore(m.key).featSearch || "").toLowerCase();
      const grid = document.getElementById("featGrid");
      grid.innerHTML = m.features.map(function(g){ const items = g.items.filter(function(it){ return !q || it.toLowerCase().includes(q) || g.group.toLowerCase().includes(q); }); if(!items.length) return ""; return '<div class="feat-group"><h3>' + esc(g.group) + '</h3><ul>' + items.map(function(it){ return '<li>' + esc(it) + '</li>'; }).join("") + '</ul></div>'; }).join("") || '<div class="empty">Aucune fonctionnalité trouvée.</div>';
    }
    paintFeatures();
    const fs = document.getElementById("featSearch"); fs.oninput = function(){ updateMod(m.key, {featSearch: fs.value}); paintFeatures(); };
  } else if(state.tab === "workflow"){
    const done = getSteps(m);
    let html = '<h2>Processus métier</h2><p style="font-size:13px;color:#64748b">' + done.length + ' / ' + m.workflow.length + ' étapes validées</p><div class="progress"><div style="width:' + Math.round(done.length / Math.max(1,m.workflow.length) * 100) + '%"></div></div>';
    m.workflow.forEach(function(s, i){ const isDone = done.indexOf(i) >= 0; html += '<button class="step ' + (isDone ? "done" : "") + '" data-step="' + i + '"><span><b>' + (i+1) + '. ' + esc(s.step) + '</b><small>Responsable : ' + esc(s.owner) + ' · Durée : ' + esc(s.duration) + '</small></span><span class="badge ' + (isDone ? "green" : "slate") + '">' + (isDone ? "Validée" : "À faire") + '</span></button>'; });
    p.innerHTML = html;
    p.querySelectorAll("[data-step]").forEach(function(b){ b.onclick = function(){ const i = Number(b.getAttribute("data-step")); const next = done.indexOf(i) >= 0 ? done.filter(function(x){ return x !== i; }) : done.concat([i]); updateMod(m.key, {steps: next}); log(m.key, (next.indexOf(i) >= 0 ? "Étape validée : " : "Étape rouverte : ") + m.workflow[i].step); renderTab(m); }; });
  } else if(state.tab === "pilotage"){
    let html = kpiCardsHtml(computeKpis(m));
    html += '<h2 style="margin-top:18px">Alertes</h2>' + alertsHtml(computeAlerts(m));
    html += '<h2 style="margin-top:18px">Répartition par statut</h2>';
    const statusIdx = m.columns.findIndex(function(c){ return /statut|priorit|niveau|état/i.test(c); });
    if(statusIdx >= 0 && rows.length){ const counts = {}; rows.forEach(function(r){ const key = String(r[statusIdx] == null ? "" : r[statusIdx]); if(key) counts[key] = (counts[key] || 0) + 1; }); const max = Math.max.apply(null, Object.values(counts).concat([1])); html += Object.keys(counts).map(function(k){ return '<div style="margin-bottom:8px"><div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:3px"><span>' + esc(k) + '</span><b>' + counts[k] + '</b></div><div style="height:8px;background:#e2e8f0;border-radius:99px;overflow:hidden"><div style="height:100%;width:' + Math.round(counts[k]/max*100) + '%;background:#0e9aa7"></div></div></div>'; }).join(""); } else html += '<div class="empty">Aucune donnée à répartir pour le moment.</div>';
    p.innerHTML = html;
  } else if(state.tab === "automations"){
    const active = getAutos(m);
    let html = '<h2>Automatisations</h2>' + m.automations.map(function(a, i){ const on = active.indexOf(i) >= 0; return '<div style="display:flex;justify-content:space-between;gap:12px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:12px;margin-bottom:8px"><div><b style="font-size:13px">' + esc(a.name) + '</b><div style="font-size:12px;color:#64748b;margin-top:3px">Déclencheur : ' + esc(a.trigger) + ' → ' + esc(a.action) + '</div></div><button class="switch ' + (on ? "on" : "") + '" data-auto="' + i + '">' + (on ? "Active" : "Activer") + '</button></div>'; }).join("") + '<p style="font-size:12px;color:#64748b">' + active.length + ' automatisation(s) active(s) sur ' + m.automations.length + '.</p>';
    p.innerHTML = html;
    p.querySelectorAll("[data-auto]").forEach(function(b){ b.onclick = function(){ const i = Number(b.getAttribute("data-auto")); const next = active.indexOf(i) >= 0 ? active.filter(function(x){ return x !== i; }) : active.concat([i]); updateMod(m.key, {autos: next}); log(m.key, (next.indexOf(i) >= 0 ? "Automatisation activée : " : "Automatisation désactivée : ") + m.automations[i].name); renderTab(m); }; });
  } else if(state.tab === "documents"){
    let html = '<h2>Documents &amp; modèles</h2><div class="feat-grid">' + m.documents.map(function(d, i){ return '<div class="doc-card"><div><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><h3>' + esc(d.name) + '</h3><span class="badge slate">' + esc(d.format) + '</span></div><p style="font-size:12px;color:#64748b">' + esc(d.description) + '</p></div><button class="btn" style="margin-top:12px" data-doc="' + i + '">⬇ Générer</button></div>'; }).join("") + '</div>';
    p.innerHTML = html;
    p.querySelectorAll("[data-doc]").forEach(function(b){ b.onclick = function(){ generateDoc(m, Number(b.getAttribute("data-doc"))); }; });
  } else if(state.tab === "connectors"){
    const active = getConnectors(m);
    let html = '<h2>Connecteurs &amp; intégrations</h2>' + m.connectors.map(function(cn, i){ const on = active.indexOf(i) >= 0; return '<div style="display:flex;justify-content:space-between;gap:12px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:12px;margin-bottom:8px"><div><b style="font-size:13px">' + esc(cn.name) + '</b><div style="font-size:12px;color:#64748b">' + esc(cn.category) + '</div></div><button class="switch ' + (on ? "on" : "") + '" data-conn="' + i + '">' + (on ? "Connecté" : "Connecter") + '</button></div>'; }).join("") + '<p style="font-size:12px;color:#64748b">' + active.length + ' connecteur(s) activé(s) sur ' + m.connectors.length + '.</p>';
    p.innerHTML = html;
    p.querySelectorAll("[data-conn]").forEach(function(b){ b.onclick = function(){ const i = Number(b.getAttribute("data-conn")); const next = active.indexOf(i) >= 0 ? active.filter(function(x){ return x !== i; }) : active.concat([i]); updateMod(m.key, {connectors: next}); log(m.key, (next.indexOf(i) >= 0 ? "Connecteur connecté : " : "Connecteur déconnecté : ") + m.connectors[i].name); renderTab(m); }; });
  } else if(state.tab === "ai"){
    const hist = st.chat || [];
    let html = '<h2>Assistant IA — ' + esc(m.title) + '</h2><div class="chat" id="chat">' + (hist.length ? hist.map(function(msg){ return '<div class="msg ' + msg.role + '">' + esc(msg.text) + '</div>'; }).join("") : '<div class="msg bot">Bonjour ! Je suis l\\'assistant IA du module ' + esc(m.title) + '. Posez-moi une question sur les KPI, les alertes, les données du registre, le workflow ou les fonctionnalités.</div>') + '</div><div class="suggest"><button data-ask="Quels sont les indicateurs clés ?">Indicateurs clés</button><button data-ask="Quelles sont les alertes en cours ?">Alertes</button><button data-ask="Combien d\\'enregistrements et quel est le statut ?">Registre</button><button data-ask="Quelles fonctionnalités sont couvertes ?">Fonctionnalités</button><button data-ask="Quel est le workflow ?">Workflow</button></div><div style="display:flex;gap:8px;margin-top:10px"><input class="input" id="aiInput" style="flex:1" placeholder="Poser une question…"><button class="btn primary" id="aiSend">Envoyer</button></div>';
    p.innerHTML = html;
    const chat = document.getElementById("chat");
    chat.scrollTop = chat.scrollHeight;
    function ask(q){ if(!q.trim()) return; const nextHist = hist.concat([{role:"user", text:q}, {role:"bot", text:aiAnswer(m, q)}]).slice(-20); updateMod(m.key, {chat: nextHist}); renderTab(m); }
    document.getElementById("aiSend").onclick = function(){ const el = document.getElementById("aiInput"); ask(el.value); };
    document.getElementById("aiInput").onkeydown = function(e){ if(e.key === "Enter"){ ask(e.target.value); } };
    p.querySelectorAll("[data-ask]").forEach(function(b){ b.onclick = function(){ ask(b.getAttribute("data-ask")); }; });
  } else if(state.tab === "map" || state.tab === "3d"){
    p.innerHTML = '<h2>' + (state.tab === "map" ? "Cartographie géospatiale" : "Vue 3D / BIM") + ' — ' + esc(m.title) + '</h2>' + vizSvg(m, state.tab) + '<div class="legend">' + (state.tab === "map" ? '<span>🟢 Parcelle validée</span><span>🟠 Analyse en cours</span><span>🔵 Zone projet</span><span>Fond de plan cadastral simulé — connectez Google Maps / Cadastre pour les données réelles.</span>' : '<span>Maquette volumétrique de démonstration — connectez IFC / Revit / Autodesk ACC pour la synchronisation.</span>') + '</div>';
  } else if(state.tab === "journal"){
    const j = getJournal(m);
    let html = '<h2>Journal d\\'audit local</h2>';
    if(!j.length) html += '<div class="empty">Aucune action enregistrée. Modifiez le registre, validez une étape ou activez une automatisation.</div>';
    j.forEach(function(e){ html += '<div class="log"><span>' + esc(e.action) + '</span><span style="white-space:nowrap;color:#94a3b8">' + new Date(e.at).toLocaleString("fr-FR") + '</span></div>'; });
    p.innerHTML = html;
  }
}
function aiAnswer(m, q){
  const s = q.toLowerCase();
  const rows = getRows(m);
  if(/kpi|indicateur|performance|chiffre/.test(s)) return "Indicateurs calculés sur vos données (" + getRows(m).length + " enregistrements) :\\n" + computeKpis(m).map(function(k){ return "• " + k.label + " : " + k.value + " (" + k.delta + ")"; }).join("\\n");
  if(/alerte|risque|vigilance|probl/.test(s)) return "Alertes détectées dans vos données :\\n" + computeAlerts(m).map(function(a){ return "• [" + a.level + "] " + a.text; }).join("\\n");
  if(/registre|enregistr|donn|combien|ligne/.test(s)){ const statusIdx = m.columns.findIndex(function(c){ return /statut|priorit|niveau|état/i.test(c); }); let t = "Le registre contient " + rows.length + " enregistrements."; if(statusIdx >= 0){ const counts = {}; rows.forEach(function(r){ counts[r[statusIdx]] = (counts[r[statusIdx]] || 0) + 1; }); t += " Répartition : " + Object.keys(counts).map(function(k){ return k + " : " + counts[k]; }).join(", ") + "."; } return t; }
  if(/fonctionnalit|feature|capacit|concurrent|parit/.test(s)){ return "Fonctionnalités couvertes (" + m.features.reduce(function(a,g){ return a + g.items.length; },0) + ") :\\n" + m.features.map(function(g){ return "• " + g.group + " — " + g.items.slice(0,3).join(", ") + (g.items.length > 3 ? "…" : ""); }).join("\\n") + "\\nRéférences marché : " + m.competitors.join(", ") + "."; }
  if(/workflow|étape|process|étapes/.test(s)) return "Workflow :\\n" + m.workflow.map(function(w, i){ return (i+1) + ". " + w.step + " (" + w.owner + ", " + w.duration + ")"; }).join("\\n");
  if(/automat|règle|rule/.test(s)) return "Automatisations disponibles :\\n" + m.automations.map(function(a){ return "• " + a.name + " : " + a.trigger + " → " + a.action; }).join("\\n");
  if(/document|modèle|pdf|export/.test(s)) return "Documents générables : " + m.documents.map(function(d){ return d.name + " (" + d.format + ")"; }).join(", ") + ".";
  if(/connecteur|intégration|api|outil/.test(s)) return "Connecteurs : " + m.connectors.map(function(c){ return c.name; }).join(", ") + ".";
  return "Je peux vous aider sur " + m.title + " : indicateurs clés, alertes, registre (" + rows.length + " enregistrements), fonctionnalités, workflow, automatisations, documents ou connecteurs. Reformulez votre question avec l'un de ces mots-clés.";
}
function vizSvg(m, kind){
  if(kind === "map"){
    const pts = ["80,40 200,60 240,150 140,200 60,140", "260,70 360,50 390,140 300,180 250,130", "110,220 230,230 250,300 130,310", "320,200 430,190 450,290 340,310"];
    const colors = ["#0e9aa7","#e8a07a","#3b82f6","#0e9aa7"];
    return '<div class="viz"><div class="grid"></div><svg viewBox="0 0 500 340" preserveAspectRatio="xMidYMid slice">' + pts.map(function(p, i){ return '<polygon points="' + p + '" fill="' + colors[i % colors.length] + '" fill-opacity=".45" stroke="' + colors[i % colors.length] + '" stroke-width="2"/>'; }).join("") + '<text x="140" y="130" font-size="12" fill="#002934" font-weight="700">Parcelle A</text><text x="310" y="120" font-size="12" fill="#002934" font-weight="700">Zone B</text><text x="170" y="275" font-size="12" fill="#002934" font-weight="700">Lot C</text><text x="370" y="255" font-size="12" fill="#002934" font-weight="700">Réserve D</text></svg></div>';
  }
  let bars = "";
  for(let i = 0; i < 6; i++){ const h = 60 + ((i * 37 + m.key.length * 13) % 140); const x = 70 + i * 70; bars += '<rect x="' + x + '" y="' + (290 - h) + '" width="42" height="' + h + '" rx="4" fill="#0e9aa7" opacity="' + (0.55 + (i % 3) * 0.15) + '"/><text x="' + (x + 21) + '" y="' + (282 - h) + '" text-anchor="middle" font-size="11" fill="#002934" font-weight="700">N' + (i+1) + '</text>'; }
  return '<div class="viz" style="background:linear-gradient(180deg,#e0f2fe,#f0fdfa)"><div class="grid"></div><svg viewBox="0 0 540 320">' + bars + '<line x1="50" y1="290" x2="500" y2="290" stroke="#002934" stroke-width="2" opacity=".4"/><text x="270" y="314" text-anchor="middle" font-size="11" fill="#475569">Niveaux / volumes du modèle — ' + esc(m.title) + '</text></svg></div>';
}
function openRowModal(m, index){
  const rows = getRows(m);
  const row = index == null ? m.columns.map(function(){ return ""; }) : rows[index];
  const fields = m.columns.map(function(c, i){
    const label = esc(c); const val = row[i] == null ? "" : row[i];
    const isStatus = /statut|priorit|niveau|état/i.test(c);
    if(isStatus){ const values = Array.from(new Set(rows.map(function(r){ return r[i]; }).filter(function(x){ return x != null; }))); if(values.length && values.indexOf(val) < 0) values.push(val); return '<div class="form-row"><label>' + label + '</label><select data-field="' + i + '">' + values.map(function(v){ return '<option ' + (String(v) === String(val) ? "selected" : "") + '>' + esc(v) + '</option>'; }).join("") + '</select></div>'; }
    return '<div class="form-row"><label>' + label + '</label><input data-field="' + i + '" value="' + esc(val) + '" placeholder="Saisir ' + label.toLowerCase() + '…"></div>';
  }).join("");
  document.getElementById("modalRoot").innerHTML = '<div class="modal-back"><div class="modal"><h3>' + (index == null ? "Nouveau" : "Modifier") + ' — ' + esc(m.title) + '</h3>' + fields + '<div class="modal-actions"><button class="btn" id="mCancel">Annuler</button><button class="btn primary" id="mSave">Enregistrer</button></div></div></div>';
  document.getElementById("mCancel").onclick = function(){ document.getElementById("modalRoot").innerHTML = ""; };
  document.querySelector(".modal-back").onclick = function(e){ if(e.target.className === "modal-back") document.getElementById("modalRoot").innerHTML = ""; };
  document.getElementById("mSave").onclick = function(){
    const inputs = document.querySelectorAll("[data-field]");
    const values = [];
    inputs.forEach(function(el){ values[Number(el.getAttribute("data-field"))] = el.value; });
    if(!String(values[0] || "").trim()){ alert("Le premier champ est obligatoire."); return; }
    const numeric = values.map(function(v, i){ const raw = String(v); const cleaned = raw.replace(/\\s/g, "").replace(",", "."); const isNum = cleaned !== "" && !isNaN(Number(cleaned)); return isNum && !/^[A-Za-z]/.test(raw) && raw.length > 0 ? Number(cleaned) : raw.trim(); });
    const next = rows.slice();
    if(index == null){ next.unshift(numeric); log(m.key, "Création : " + numeric[0]); } else { next[index] = numeric; log(m.key, "Modification : " + numeric[0]); }
    setRows(m, next);
    document.getElementById("modalRoot").innerHTML = "";
    toast(index == null ? "Enregistrement ajouté" : "Enregistrement mis à jour");
    renderModule(m);
  };
}
function exportCsv(m, rows){
  const header = m.columns.map(function(c){ return '"' + String(c).replace(/"/g,'""') + '"'; }).join(";");
  const lines = rows.map(function(r){ return r.map(function(v){ return '"' + String(v == null ? "" : v).replace(/"/g,'""') + '"'; }).join(";"); });
  download(m.key + ".csv", "\\uFEFF" + [header].concat(lines).join("\\r\\n"), "text/csv;charset=utf-8");
  toast("Export CSV généré");
}
function generateDoc(m, index){
  const d = m.documents[index];
  const rows = getRows(m);
  const content = ["REOS ONE — " + m.title, "Document : " + d.name + " (" + d.format + ")", "Description : " + d.description, "Date : " + new Date().toLocaleString("fr-FR"), "", "Synthèse : " + m.subtitle, "", "Indicateurs clés (données locales) :"].concat(computeKpis(m).map(function(k){ return "- " + k.label + " : " + k.value + " (" + k.delta + ")"; })).concat(["", "Alertes :"]).concat(computeAlerts(m).map(function(a){ return "- [" + a.level + "] " + a.text; })).concat(["", "Registre (" + rows.length + " enregistrements) :"]).concat(rows.slice(0,20).map(function(r){ return "- " + r.join(" | "); })).join("\\n");
  download(m.key + "-" + index + ".txt", "\\uFEFF" + content, "text/plain;charset=utf-8");
  log(m.key, "Document généré : " + d.name);
  toast("Document généré : " + d.name);
}
function download(name, content, type){
  const blob = new Blob([content], {type: type});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}
function route(){
  let raw = (location.hash || "").replace("#","");
  if(!raw){ raw = new URLSearchParams(location.search).get("module") || "home"; }
  const key = raw.split("?")[0];
  const m = key && key !== "home" ? findModule(key) : null;
  const previousKey = state.module ? state.module.key : null;
  state.module = m;
  if(!m || previousKey !== m.key) state.tab = "overview";
  navRender();
  if(m){ renderModule(m); } else { renderHome(); }
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("app").classList.remove("menu-open");
}
document.getElementById("navSearch").addEventListener("input", function(e){ state.navQuery = e.target.value; navRender(); });
document.getElementById("menuBtn").onclick = function(){ document.getElementById("sidebar").classList.add("open"); document.getElementById("app").classList.add("menu-open"); };
document.getElementById("scrim").onclick = function(){ document.getElementById("sidebar").classList.remove("open"); document.getElementById("app").classList.remove("menu-open"); };
document.getElementById("btnExportAll").onclick = function(){ download("reos-one-saas-export.json", JSON.stringify({ exportedAt: new Date().toISOString(), data: loadAll() }, null, 2), "application/json"); toast("Export JSON généré"); };
document.getElementById("btnImportAll").onclick = function(){ document.getElementById("fileImport").click(); };
document.getElementById("fileImport").onchange = function(e){ const f = e.target.files[0]; if(!f) return; const reader = new FileReader(); reader.onload = function(){ try { const parsed = JSON.parse(String(reader.result)); if(parsed && parsed.data){ saveAll(parsed.data); toast("Import réussi"); route(); } else { alert("Format invalide : clé 'data' attendue."); } } catch { alert("Fichier JSON invalide."); } }; reader.readAsText(f); e.target.value = ""; };
document.getElementById("btnResetAll").onclick = function(){ if(confirm("Réinitialiser toutes les données locales du SaaS HTML ?")){ localStorage.removeItem(KEY); toast("SaaS réinitialisé"); location.hash = "#home"; route(); } };
window.addEventListener("hashchange", route);
route();
</script>
</body>
</html>`;

fs.mkdirSync(path.join(root, "public"), { recursive: true });
fs.writeFileSync(path.join(root, "public", "saas.html"), html, "utf8");
fs.rmSync(tmpDir, { recursive: true, force: true });
console.log("public/saas.html generated:", (html.length / 1024).toFixed(1), "KB,", modules.length, "modules");
