import type { SupabaseClient, User } from "@supabase/supabase-js";

export interface Membership {
  organizationId: string;
  role: string;
}

/**
 * Retourne l'appartenance active d'un utilisateur à une organisation.
 * Une seule organisation par défaut est supportée dans le parcours actuel ;
 * la première membership active (plus ancienne) est utilisée.
 */
export async function getMembership(
  admin: SupabaseClient,
  userId: string
): Promise<Membership | null> {
  const { data } = await admin
    .from("organization_members")
    .select("organization_id, role, is_active, joined_at")
    .eq("user_id", userId)
    .eq("is_active", true)
    .order("joined_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (!data?.organization_id) return null;
  return { organizationId: data.organization_id as string, role: (data.role as string) ?? "member" };
}

/**
 * Garantit que l'utilisateur possède un profil, une organisation personnelle
 * et une membership owner. Utilisé au premier accès aux modules.
 * Toutes les opérations passent par le client admin (serveur) après
 * authentification vérifiée de l'utilisateur.
 */
export async function ensureOrganization(
  admin: SupabaseClient,
  user: User
): Promise<Membership> {
  const existing = await getMembership(admin, user.id);
  if (existing) return existing;

  const meta = (user.user_metadata ?? {}) as {
    full_name?: string;
    first_name?: string;
    last_name?: string;
  };
  const fullName = meta.full_name?.trim() || "";
  const firstName = meta.first_name?.trim() || fullName.split(" ")[0] || "Utilisateur";
  const lastName =
    meta.last_name?.trim() || fullName.split(" ").slice(1).join(" ") || "REOS ONE";
  const email = user.email ?? `user-${user.id.slice(0, 8)}@reosone.cloud`;

  // Profil (le trigger peut déjà l'avoir créé ; upsert sans écraser les champs riches)
  await admin
    .from("profiles")
    .upsert(
      {
        id: user.id,
        email,
        first_name: firstName,
        last_name: lastName,
        is_active: true,
        email_verified_at: user.email_confirmed_at ?? new Date().toISOString(),
      },
      { onConflict: "id" }
    )
    .select("id")
    .maybeSingle();

  const baseSlug = `org-${user.id.replace(/-/g, "").slice(0, 10)}`;
  const slug = `${baseSlug}-${Date.now().toString(36)}`;
  const orgName = fullName ? `Organisation de ${fullName}` : "Mon organisation REOS ONE";

  const { data: org, error: orgError } = await admin
    .from("organizations")
    .insert({
      name: orgName,
      slug,
      email,
      subscription_status: "trial",
      subscription_tier: "starter",
    })
    .select("id")
    .single();

  if (orgError || !org?.id) {
    // En cas de collision / politique, retenter une lecture de membership
    const retry = await getMembership(admin, user.id);
    if (retry) return retry;
    throw new Error(`Création d'organisation impossible: ${orgError?.message ?? "inconnue"}`);
  }

  const organizationId = org.id as string;

  const { error: memberError } = await admin.from("organization_members").insert({
    organization_id: organizationId,
    user_id: user.id,
    role: "owner",
    is_active: true,
    accepted_at: new Date().toISOString(),
  });

  if (memberError) {
    const retry = await getMembership(admin, user.id);
    if (retry) return retry;
    throw new Error(`Création de membership impossible: ${memberError.message}`);
  }

  return { organizationId, role: "owner" };
}
