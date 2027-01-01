import { NextResponse } from "next/server";
import { getRequestUser } from "@/lib/auth/request-user";
import { createAdminClient } from "@/lib/supabase/admin";
import { ensureOrganization } from "@/lib/org/ensure";

/**
 * Crée (si nécessaire) l'organisation personnelle de l'utilisateur
 * et retourne l'identifiant d'organisation utilisé par les modules.
 * Appelé automatiquement par le client au premier accès.
 */
export async function POST(request: Request) {
  const user = await getRequestUser(request);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const admin = createAdminClient();
    const membership = await ensureOrganization(admin, user);
    return NextResponse.json({
      organizationId: membership.organizationId,
      role: membership.role,
    });
  } catch (error) {
    console.error("[org/bootstrap] failed:", error);
    return NextResponse.json(
      { error: "ORG_BOOTSTRAP_FAILED", message: error instanceof Error ? error.message : "Erreur serveur" },
      { status: 500 }
    );
  }
}
