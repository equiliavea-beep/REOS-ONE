/**
 * Vérification de la persistance module_records et de l'isolation multi-orgs.
 *
 *   node scripts/verify-persistence.mjs
 *
 * Prérequis :
 *  - .env.local avec NEXT_PUBLIC_SUPABASE_URL / ANON / SERVICE_ROLE
 *  - le serveur Next tourne sur BASE_URL (défaut http://localhost:3000)
 *  - migration 003_module_records.sql appliquée pour les tests CRUD complets.
 *
 * Le script crée deux utilisateurs de test confirmés (idempotent), bootstrap
 * leurs organisations, puis vérifie :
 *  - si la table manque : bootstrap OK + MIGRATION_REQUIRED (code 2)
 *  - sinon : CRUD + isolation org A / org B.
 */
import fs from "node:fs";

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
const MODULE = "sales-crm";

function loadEnv() {
  const text = fs.readFileSync(".env.local", "utf8");
  const env = {};
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    env[m[1]] = v;
  }
  return env;
}

const env = loadEnv();
const URL = env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const SERVICE = env.SUPABASE_SERVICE_ROLE_KEY;
if (!URL || !ANON || !SERVICE) {
  console.error("Variables Supabase manquantes dans .env.local");
  process.exit(1);
}

const USERS = [
  { email: "reos-test-a@reosone.cloud", password: "ReosTest#2027!A", name: "REOS Test Org A" },
  { email: "reos-test-b@reosone.cloud", password: "ReosTest#2027!B", name: "REOS Test Org B" },
];

async function ensureUser(u) {
  // Création admin (confirmé) — ignore si existe déjà.
  const create = await fetch(`${URL}/auth/v1/admin/users`, {
    method: "POST",
    headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      email: u.email,
      password: u.password,
      email_confirm: true,
      user_metadata: { full_name: u.name },
    }),
  });
  if (!create.ok && create.status !== 422) {
    const text = await create.text();
    if (!/already|exists|registered/i.test(text)) {
      console.log(`  (création ${u.email}: ${create.status} — on tente la connexion)`);
    }
  }
  // Connexion password
  const login = await fetch(`${URL}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: ANON, "Content-Type": "application/json" },
    body: JSON.stringify({ email: u.email, password: u.password }),
  });
  if (!login.ok) throw new Error(`Connexion impossible pour ${u.email}: ${login.status}`);
  const session = await login.json();
  return session.access_token;
}

async function api(token, path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });
  let body = null;
  const text = await res.text();
  try { body = text ? JSON.parse(text) : null; } catch { body = text; }
  return { status: res.status, body };
}

const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
};

const tokens = [];
for (const u of USERS) {
  process.stdout.write(`Préparation ${u.email} ... `);
  const token = await ensureUser(u);
  tokens.push(token);
  const boot = await api(token, "/api/org/bootstrap", { method: "POST" });
  check(`Bootstrap organisation ${u.email}`, boot.status === 200 && Boolean(boot.body?.organizationId), `HTTP ${boot.status}`);
  console.log("");
}

const [tokenA, tokenB] = tokens;

// Sonde GET
const probe = await api(tokenA, `/api/modules/${MODULE}/records`);
if (probe.status === 503 && probe.body?.error === "MIGRATION_REQUIRED") {
  console.log("\n⚠️  Table module_records absente.");
  console.log("   Exécutez supabase/migrations/003_module_records.sql dans le SQL Editor Supabase,");
  console.log("   puis relancez : node scripts/verify-persistence.mjs");
  console.log("   Le bootstrap des deux organisations de test a réussi.\n");
  process.exit(2);
}

check("GET records A (200)", probe.status === 200, `HTTP ${probe.status}`);

const recordId = `verify-${Date.now()}`;
const created = await api(tokenA, `/api/modules/${MODULE}/records`, {
  method: "POST",
  body: JSON.stringify({ recordId, values: ["VERIFY", "Test isolation", 42, "2027-01-01", "Brouillon"] }),
});
check("A crée un enregistrement", created.status === 201, `HTTP ${created.status}`);

const listA = await api(tokenA, `/api/modules/${MODULE}/records`);
check("A voit son enregistrement", Array.isArray(listA.body?.records) && listA.body.records.some((r) => r.record_id === recordId));

const listB = await api(tokenB, `/api/modules/${MODULE}/records`);
check("B ne voit PAS l'enregistrement de A", Array.isArray(listB.body?.records) && !listB.body.records.some((r) => r.record_id === recordId), `${listB.body?.records?.length ?? "?"} ligne(s) B`);

const patchB = await api(tokenB, `/api/modules/${MODULE}/records/${recordId}`, {
  method: "PATCH",
  body: JSON.stringify({ values: ["HACK", "B", 1, "2027-01-01", "Piraté"] }),
});
check("B ne peut PAS modifier la ligne de A (404)", patchB.status === 404, `HTTP ${patchB.status}`);

const deleteB = await api(tokenB, `/api/modules/${MODULE}/records/${recordId}`, { method: "DELETE" });
check("B ne peut PAS supprimer la ligne de A (404)", deleteB.status === 404, `HTTP ${deleteB.status}`);

const deleteA = await api(tokenA, `/api/modules/${MODULE}/records/${recordId}`, { method: "DELETE" });
check("A supprime sa ligne (200)", deleteA.status === 200, `HTTP ${deleteA.status}`);

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} vérifications réussies.`);
process.exit(failed.length ? 1 : 0);
