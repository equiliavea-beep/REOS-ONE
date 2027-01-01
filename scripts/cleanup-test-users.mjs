/**
 * Supprime les comptes de test créés par scripts/verify-persistence.mjs
 * (reos-test-a@reosone.cloud, reos-test-b@reosone.cloud).
 * Les profils, organisations et memberships sont supprimés en cascade
 * (FK auth.users -> profiles -> organization_members -> organizations).
 *
 * Usage: node scripts/cleanup-test-users.mjs
 */
import fs from "node:fs";

const envText = fs.readFileSync(".env.local", "utf8");
const env = {};
for (const line of envText.split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (!m) continue;
  let v = m[2].trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
  env[m[1]] = v;
}

const TEST_EMAILS = new Set(["reos-test-a@reosone.cloud", "reos-test-b@reosone.cloud"]);

const URL = env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE = env.SUPABASE_SERVICE_ROLE_KEY;

async function main() {
  // Lister les utilisateurs
  const list = await fetch(`${URL}/auth/v1/admin/users`, {
    headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}` },
  });
  if (!list.ok) throw new Error(`list failed: ${list.status}`);
  const data = await list.json();
  const targets = (data.users || []).filter((u) => TEST_EMAILS.has(u.email?.toLowerCase()));
  if (targets.length === 0) {
    console.log("Aucun compte de test trouvé.");
    return;
  }
  for (const u of targets) {
    console.log(`Suppression de ${u.email} ...`);
    const res = await fetch(`${URL}/auth/v1/admin/users/${u.id}`, {
      method: "DELETE",
      headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}` },
    });
    console.log(`  ${res.status} ${u.email}`);
  }
  console.log("Nettoyage terminé.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
