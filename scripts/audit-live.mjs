/**
 * Audit live Supabase (lecture seule, sans exposer les secrets).
 * Charge .env.local, interroge PostgREST (OpenAPI) et l'Admin Auth.
 * Usage: node scripts/audit-live.mjs
 */
import fs from "node:fs";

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

if (!URL || !SERVICE) {
  console.log("MISSING URL or SERVICE KEY");
  process.exit(1);
}

const out = [];
const log = (...a) => console.log(...a);

// 1. PostgREST root OpenAPI -> table list
try {
  const res = await fetch(`${URL}/rest/v1/`, {
    headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}` },
  });
  log("PostgREST root status:", res.status);
  if (res.ok) {
    const spec = await res.json();
    const paths = Object.keys(spec.paths || {}).filter((p) => p !== "/");
    const tables = paths.map((p) => p.replace(/^\//, ""));
    log(`Tables/views exposées (${tables.length}):`);
    log("  " + tables.sort().join(", "));
  } else {
    log("PostgREST error body:", (await res.text()).slice(0, 300));
  }
} catch (e) {
  log("PostgREST fetch failed:", e.message);
}

// 2. Probe key tables
const KEY_TABLES = [
  "profiles", "organizations", "organization_members", "projects",
  "billing_plans", "billing_customers", "subscriptions", "trials",
  "module_records", "audit_log", "ai_usage", "documents", "parcels",
];
log("\nSonde tables clés:");
for (const t of KEY_TABLES) {
  try {
    const res = await fetch(`${URL}/rest/v1/${t}?select=*&limit=1`, {
      headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}` },
    });
    if (res.status === 200) {
      const rows = await res.json();
      log(`  OK   ${t} (${Array.isArray(rows) ? rows.length : "?"} ligne(s) échantillon)`);
    } else if (res.status === 404) {
      log(`  --   ${t} (n'existe pas / non exposée)`);
    } else {
      log(`  ??   ${t} -> ${res.status} ${(await res.text()).slice(0, 120)}`);
    }
  } catch (e) {
    log(`  ERR  ${t}: ${e.message}`);
  }
}

// 3. Auth admin: users count + providers
try {
  const res = await fetch(`${URL}/auth/v1/admin/users?per_page=100`, {
    headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}` },
  });
  log("\nAuth Admin users status:", res.status);
  if (res.ok) {
    const data = await res.json();
    const users = data.users || [];
    log("Utilisateurs:", users.length);
    for (const u of users.slice(0, 10)) {
      log(
        "  -",
        u.email,
        "| confirmé:",
        Boolean(u.email_confirmed_at),
        "| providers:",
        (u.app_metadata?.providers || []).join(","),
        "| créé:",
        (u.created_at || "").slice(0, 10)
      );
    }
  } else {
    log("Auth admin error:", (await res.text()).slice(0, 200));
  }
} catch (e) {
  log("Auth admin failed:", e.message);
}

// 4. Auth settings (public)
try {
  const res = await fetch(`${URL}/auth/v1/settings`, { headers: { apikey: ANON } });
  if (res.ok) {
    const s = await res.json();
    log("\nAuth settings:");
    log("  external providers:", JSON.stringify(s.external || {}));
    log("  disable_signup:", s.disable_signup);
    log("  mailer_autoconfirm:", s.mailer_autoconfirm);
  }
} catch (e) {
  log("settings failed:", e.message);
}
