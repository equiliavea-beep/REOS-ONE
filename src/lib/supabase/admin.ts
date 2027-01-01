import { createClient } from "@supabase/supabase-js";

/**
 * Client Supabase privilégié (service_role) — SERVEUR UNIQUEMENT.
 * Ne jamais importer ce module dans un composant client.
 * Utilisé après vérification de l'identité de l'utilisateur (cookie ou Bearer)
 * pour des opérations système comme le bootstrap d'organisation.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error("Supabase service role non configuré");
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
