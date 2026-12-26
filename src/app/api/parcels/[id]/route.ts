import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getParcelById, updateParcel, deleteParcel, getParcelHistory } from "@/lib/supabase/parcels-server";
import { assertCanWrite } from "@/lib/billing/gate";
import type { ParcelUpdate } from "@/types/parcels";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const organizationId = searchParams.get("organization_id");
    const includeHistory = searchParams.get("history") === "true";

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

    const parcel = await getParcelById(id, organizationId);

    let history = null;
    if (includeHistory) {
      history = await getParcelHistory(id, organizationId);
    }

    return NextResponse.json({ parcel, history });
  } catch (error) {
    console.error("Error fetching parcel:", error);
    if (error instanceof Error && error.message.includes("No rows found")) {
      return NextResponse.json({ error: "Parcel not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const gate = await assertCanWrite();
    if (!gate.allowed) {
      return NextResponse.json({ error: "Subscription required", reason: gate.reason }, { status: 402 });
    }


    const { id } = await params;
    const body = await request.json();
    const { organization_id, ...updates } = body as ParcelUpdate & { organization_id: string };

    if (!organization_id) {
      return NextResponse.json({ error: "Organization ID required" }, { status: 400 });
    }

    // Verify user has permission to update parcels in this organization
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

    const parcel = await updateParcel(id, updates, organization_id, user.id);
    return NextResponse.json({ parcel });
  } catch (error) {
    console.error("Error updating parcel:", error);
    if (error instanceof Error && error.message.includes("No rows found")) {
      return NextResponse.json({ error: "Parcel not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const gate = await assertCanWrite();
    if (!gate.allowed) {
      return NextResponse.json({ error: "Subscription required", reason: gate.reason }, { status: 402 });
    }


    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const organizationId = searchParams.get("organization_id");

    if (!organizationId) {
      return NextResponse.json({ error: "Organization ID required" }, { status: 400 });
    }

    // Verify user has permission to delete parcels in this organization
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

    const allowedRoles = ["owner", "admin"];
    if (!allowedRoles.includes(membership.role)) {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
    }

    await deleteParcel(id, organizationId);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting parcel:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}