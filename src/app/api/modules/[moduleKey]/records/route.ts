import { NextRequest, NextResponse } from "next/server";
import { MODULES } from "@/config/modules";
import { getRequestUser } from "@/lib/auth/request-user";
import { createAdminClient } from "@/lib/supabase/admin";
import { ensureOrganization } from "@/lib/org/ensure";
import { assertCanWrite } from "@/lib/billing/gate";

const MODULE_KEYS = new Set(MODULES.map((m) => m.key));

function isMissingTableError(error: unknown): boolean {
  const message =
    error && typeof error === "object" && "message" in error
      ? String((error as { message?: unknown }).message ?? "")
      : String(error ?? "");
  return /module_records|42P01|relation .* does not exist|Could not find the table/i.test(message);
}

function isBearer(request: NextRequest): boolean {
  return Boolean(request.headers.get("authorization")?.startsWith("Bearer "));
}

/** GET /api/modules/:moduleKey/records — liste les lignes du module (org de l'utilisateur). */
export async function GET(request: NextRequest, ctx: { params: Promise<{ moduleKey: string }> }) {
  const { moduleKey } = await ctx.params;
  if (!MODULE_KEYS.has(moduleKey)) {
    return NextResponse.json({ error: "Module inconnu" }, { status: 400 });
  }

  const user = await getRequestUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const admin = createAdminClient();
    const membership = await ensureOrganization(admin, user);

    const { data, error } = await admin
      .from("module_records")
      .select("record_id, values, updated_at")
      .eq("organization_id", membership.organizationId)
      .eq("module_key", moduleKey)
      .is("deleted_at", null)
      .order("created_at", { ascending: true });

    if (error) {
      if (isMissingTableError(error)) {
        return NextResponse.json(
          { error: "MIGRATION_REQUIRED", message: "La table module_records n'existe pas encore." },
          { status: 503 }
        );
      }
      throw error;
    }

    return NextResponse.json({ records: data ?? [] });
  } catch (error) {
    console.error(`[modules/${moduleKey}/records GET]`, error);
    return NextResponse.json({ error: "INTERNAL_ERROR" }, { status: 500 });
  }
}

/** POST /api/modules/:moduleKey/records — crée une ligne. */
export async function POST(request: NextRequest, ctx: { params: Promise<{ moduleKey: string }> }) {
  const { moduleKey } = await ctx.params;
  if (!MODULE_KEYS.has(moduleKey)) {
    return NextResponse.json({ error: "Module inconnu" }, { status: 400 });
  }

  const user = await getRequestUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Gate abonnement/essai uniquement pour le parcours navigateur (cookie).
  if (!isBearer(request)) {
    const gate = await assertCanWrite();
    if (!gate.allowed) {
      return NextResponse.json({ error: "SUBSCRIPTION_REQUIRED", reason: gate.reason }, { status: 402 });
    }
  }

  let body: { recordId?: unknown; values?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps JSON invalide" }, { status: 400 });
  }

  const recordId = typeof body.recordId === "string" && body.recordId.trim() ? body.recordId.trim() : null;
  const values = Array.isArray(body.values) ? body.values : null;
  if (!recordId || !values) {
    return NextResponse.json({ error: "recordId (string) et values (array) requis" }, { status: 400 });
  }

  try {
    const admin = createAdminClient();
    const membership = await ensureOrganization(admin, user);

    const { data, error } = await admin
      .from("module_records")
      .insert({
        organization_id: membership.organizationId,
        module_key: moduleKey,
        record_id: recordId,
        values,
        created_by: user.id,
        updated_by: user.id,
      })
      .select("record_id, values, updated_at")
      .single();

    if (error) {
      if (isMissingTableError(error)) {
        return NextResponse.json({ error: "MIGRATION_REQUIRED" }, { status: 503 });
      }
      // Conflit d'identifiant (upsert côté client) : retourner la ligne existante.
      if (/unique|duplicate|23505/i.test(String(error.message))) {
        const { data: existing } = await admin
          .from("module_records")
          .select("record_id, values, updated_at")
          .eq("organization_id", membership.organizationId)
          .eq("module_key", moduleKey)
          .eq("record_id", recordId)
          .maybeSingle();
        if (existing) return NextResponse.json({ record: existing }, { status: 200 });
      }
      throw error;
    }

    return NextResponse.json({ record: data }, { status: 201 });
  } catch (error) {
    console.error(`[modules/${moduleKey}/records POST]`, error);
    return NextResponse.json({ error: "INTERNAL_ERROR" }, { status: 500 });
  }
}
