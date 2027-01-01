/**
 * Confirme l'e-mail d'un utilisateur (action admin service_role).
 * Usage: node scripts/admin-confirm-user.mjs email@exemple.com
 */
import fs from "node:fs";

const email = process.argv[2];
if (!email) {
  console.error("Usage: node scripts/admin-confirm-user.mjs <email>");
  process.exit(1);
}

const envText = fs.readFileSync(".env.local", "utf8");
const env = {};
for (const line of envText.split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (m) env[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
}

const res = await fetch(`${env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/admin/users`, {
  headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}` },
});
const data = await res.json();
const user = (data.users || []).find((u) => u.email?.toLowerCase() === email.toLowerCase());
if (!user) {
  console.error("Utilisateur introuvable:", email);
  process.exit(1);
}
if (user.email_confirmed_at) {
  console.log("Déjà confirmé:", email);
  process.exit(0);
}
const upd = await fetch(`${env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/admin/users/${user.id}`, {
  method: "PUT",
  headers: {
    apikey: env.SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ email_confirm: true }),
});
console.log(upd.ok ? `E-mail confirmé: ${email}` : `Échec ${upd.status}: ${(await upd.text()).slice(0, 200)}`);
