import { NextRequest, NextResponse } from "next/server";
import { MODULES } from "@/config/modules";
import { getRequestUser } from "@/lib/auth/request-user";
import { createAdminClient } from "@/lib/supabase/admin";
import { ensureOrganization } from "@/lib/org/ensure";
import { assertCanWrite } from "@/lib/billing/gate";

const MODULE_KEYS = new Set(MODULES.map((m) => m.key));

function isBearer(request: NextRequest): boolean {
  return Boolean(request.headers.get("authorization")?.startsWith("Bearer "));
}

type Ctx = { params: Promise<{ moduleKey: string; recordId: string }> };

/** PATCH /api/modules/:moduleKey/records/:recordId — met à jour les valeurs. */
export async function PATCH(request: NextRequest, ctx: Ctx) {
  const { moduleKey, recordId } = await ctx.params;
  if (!MODULE_KEYS.has(moduleKey)) {
    return NextResponse.json({ error: "Module inconnu" }, { status: 400 });
  }

  const user = await getRequestUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!isBearer(request)) {
    const gate = await assertCanWrite();
    if (!gate.allowed) {
      return NextResponse.json({ error: "SUBSCRIPTION_REQUIRED", reason: gate.reason }, { status: 402 });
    }
  }

  let body: { values?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps JSON invalide" }, { status: 400 });
  }
  if (!Array.isArray(body.values)) {
    return NextResponse.json({ error: "values (array) requis" }, { status: 400 });
  }

  try {
    const admin = createAdminClient();
    const membership = await ensureOrganization(admin, user);

    const { data, error } = await admin
      .from("module_records")
      .update({ values: body.values, updated_by: user.id })
      .eq("organization_id", membership.organizationId)
      .eq("module_key", moduleKey)
      .eq("record_id", recordId)
      .is("deleted_at", null)
      .select("record_id, values, updated_at")
      .maybeSingle();

    if (error) throw error;
    if (!data) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    return NextResponse.json({ record: data });
  } catch (error) {
    console.error(`[records PATCH ${moduleKey}/${recordId}]`, error);
    return NextResponse.json({ error: "INTERNAL_ERROR" }, { status: 500 });
  }
}

/** DELETE /api/modules/:moduleKey/records/:recordId — suppression douce. */
export async function DELETE(request: NextRequest, ctx: Ctx) {
  const { moduleKey, recordId } = await ctx.params;
  if (!MODULE_KEYS.has(moduleKey)) {
    return NextResponse.json({ error: "Module inconnu" }, { status: 400 });
  }

  const user = await getRequestUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!isBearer(request)) {
    const gate = await assertCanWrite();
    if (!gate.allowed) {
      return NextResponse.json({ error: "SUBSCRIPTION_REQUIRED", reason: gate.reason }, { status: 402 });
    }
  }

  try {
    const admin = createAdminClient();
    const membership = await ensureOrganization(admin, user);

    const { data, error } = await admin
      .from("module_records")
      .update({ deleted_at: new Date().toISOString(), updated_by: user.id })
      .eq("organization_id", membership.organizationId)
      .eq("module_key", moduleKey)
      .eq("record_id", recordId)
      .is("deleted_at", null)
      .select("id")
      .maybeSingle();

    if (error) throw error;
    if (!data) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(`[records DELETE ${moduleKey}/${recordId}]`, error);
    return NextResponse.json({ error: "INTERNAL_ERROR" }, { status: 500 });
  }
}
