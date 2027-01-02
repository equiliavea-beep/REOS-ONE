import "server-only";

import { createClient } from "@supabase/supabase-js";
import { Agent, fetch as undiciFetch } from "undici";

/**
 * Client Supabase privilégié (service_role) — SERVEUR UNIQUEMENT.
 * Ne jamais importer ce module dans un composant client.
 * Utilisé après vérification de l'identité de l'utilisateur (cookie ou Bearer)
 * pour des opérations système comme le bootstrap d'organisation ou la
 * facturation (webhook, checkout).
 *
 * Le fetch global de Node applique un timeout de connexion de 10 s, trop
 * court sur certains réseaux vers Supabase/SaSPay. On utilise le fetch undici
 * embarqué avec un Agent dédié (30 s) pour les appels serveur privilégiés.
 */
const adminDispatcher = new Agent({
  connectTimeout: 30_000,
  headersTimeout: 30_000,
  bodyTimeout: 30_000,
});

const serverFetch: typeof fetch = ((input: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]) =>
  (undiciFetch as unknown as typeof fetch)(input, {
    ...(init ?? {}),
    // Option undici non standard dans RequestInit.
    ...({ dispatcher: adminDispatcher } as Record<string, unknown>),
  } as RequestInit)) as typeof fetch;

export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error("Supabase service role non configuré");
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: serverFetch },
  });
}
