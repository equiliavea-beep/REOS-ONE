import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getParcels, createParcel } from "@/lib/supabase/parcels-server";
import { assertCanWrite } from "@/lib/billing/gate";
import type { ParcelInsert } from "@/types/parcels";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const organizationId = searchParams.get("organization_id");
    const projectId = searchParams.get("project_id") || undefined;

    if (!organizationId) {
      return NextResponse.json({ error: "Organization ID required" }, { status: 400 });
    }

    // Verify user has access to this organization
    const { data: membership } = await supabase
      .from("organization_members")
      .select("role")
      .eq("organization_id", organizationId)
      .eq("user_id", user.id)
      .eq("is_active", true)
      .single();

    if (!membership) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const parcels = await getParcels(organizationId, projectId);
    return NextResponse.json({ parcels });
  } catch (error) {
    console.error("Error fetching parcels:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Gating abonnement/essai (CAH): après expiration essai, création/modification bloquée.
    const gate = await assertCanWrite();
    if (!gate.allowed) {
      return NextResponse.json({ error: "Subscription required", reason: gate.reason }, { status: 402 });
    }

    const body = await request.json();
    const { organization_id, ...parcelData } = body as ParcelInsert & { organization_id: string };

    if (!organization_id) {
      return NextResponse.json({ error: "Organization ID required" }, { status: 400 });
    }

    // Verify user has permission to create parcels in this organization
    const { data: membership } = await supabase
      .from("organization_members")
      .select("role")
      .eq("organization_id", organization_id)
      .eq("user_id", user.id)
      .eq("is_active", true)
      .single();

    if (!membership) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const allowedRoles = ["owner", "admin", "member"];
    if (!allowedRoles.includes(membership.role)) {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
    }

    const parcel = await createParcel(parcelData, organization_id, user.id);
    return NextResponse.json({ parcel }, { status: 201 });
  } catch (error) {
    console.error("Error creating parcel:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}