import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Identifie l'utilisateur de la requête :
 * 1. session cookie @supabase/ssr (navigateur)
 * 2. jeton Bearer (tests, API externes, mobile)
 * Retourne null si non authentifié. Ne fait jamais confiance à un userId
 * transmis dans le corps de la requête.
 */
export async function getRequestUser(request?: Request): Promise<User | null> {
  // 1. Session cookie
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) return user;
  } catch {
    // les cookies peuvent être absents sur un appel Bearer
  }

  // 2. Jeton Bearer
  const authHeader = request?.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7).trim() : null;
  if (!token) return null;

  // Un premier appel peut échouer sur un timeout réseau à froid : on réessaie
  // une fois, uniquement sur exception (pas sur un jeton invalide).
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const admin = createAdminClient();
      const {
        data: { user },
        error,
      } = await admin.auth.getUser(token);
      if (error || !user) return null;
      return user;
    } catch {
      if (attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 600));
        continue;
      }
      return null;
    }
  }
  return null;
}
