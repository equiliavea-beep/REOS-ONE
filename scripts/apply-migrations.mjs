#!/usr/bin/env node
/**
 * Applique les migrations SQL sur la base Supabase (Postgres).
 * Usage:
 *   $env:DATABASE_URL="postgresql://postgres.<ref>:<password>@aws-0-...pooler.supabase.com:6543/postgres"
 *   node scripts/apply-migrations.mjs
 *
 * Récupérer DATABASE_URL dans Supabase Dashboard > Project Settings > Database > Connection string (URI).
 */
import fs from "node:fs";
import path from "node:path";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("DATABASE_URL manquant. Renseigne la connection string Postgres (Supabase > Settings > Database).");
  process.exit(1);
}

let pg;
try {
  pg = await import("pg");
} catch {
  console.error("Le package 'pg' est requis: npm i -D pg");
  process.exit(1);
}

const { Client } = pg.default ?? pg;
const client = new Client({ connectionString: databaseUrl, ssl: { rejectUnauthorized: false } });
await client.connect();

const migrations = [
  "supabase/migrations/001_initial_schema.sql",
  "supabase/migrations/002_billing.sql",
];

for (const file of migrations) {
  const sql = fs.readFileSync(path.resolve(file), "utf8");
  console.log(`Applying ${file}...`);
  await client.query(sql);
  console.log(`OK ${file}`);
}

await client.end();
console.log("Migrations appliquées.");
