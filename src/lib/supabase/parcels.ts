"use client";

import { createClient } from "./client";
import type { Parcel, ParcelInsert, ParcelUpdate } from "@/types/parcels";

export async function getParcels(organizationId: string, projectId?: string) {
  const supabase = createClient();

  let query = supabase
    .from("parcels")
    .select(`
      *,
      project:projects(id, name),
      created_by_user:profiles!parcels_created_by_fkey(id, full_name, email),
      updated_by_user:profiles!parcels_updated_by_fkey(id, full_name, email)
    `)
    .eq("organization_id", organizationId)
    .order("created_at", { ascending: false });

  if (projectId) {
    query = query.eq("project_id", projectId);
  }

  const { data, error } = await query;

  if (error) throw error;
  return data as Parcel[];
}

export async function getParcelById(id: string, organizationId: string) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("parcels")
    .select(`
      *,
      project:projects(id, name),
      created_by_user:profiles!parcels_created_by_fkey(id, full_name, email),
      updated_by_user:profiles!parcels_updated_by_fkey(id, full_name, email)
    `)
    .eq("id", id)
    .eq("organization_id", organizationId)
    .single();

  if (error) throw error;
  return data as Parcel;
}

export async function createParcel(parcel: ParcelInsert, organizationId: string, userId: string) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("parcels")
    .insert({
      ...parcel,
      organization_id: organizationId,
      created_by: userId,
      updated_by: userId,
    })
    .select(`
      *,
      project:projects(id, name),
      created_by_user:profiles!parcels_created_by_fkey(id, full_name, email),
      updated_by_user:profiles!parcels_updated_by_fkey(id, full_name, email)
    `)
    .single();

  if (error) throw error;
  return data as Parcel;
}

export async function updateParcel(id: string, updates: ParcelUpdate, organizationId: string, userId: string) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("parcels")
    .update({
      ...updates,
      updated_by: userId,
    })
    .eq("id", id)
    .eq("organization_id", organizationId)
    .select(`
      *,
      project:projects(id, name),
      created_by_user:profiles!parcels_created_by_fkey(id, full_name, email),
      updated_by_user:profiles!parcels_updated_by_fkey(id, full_name, email)
    `)
    .single();

  if (error) throw error;
  return data as Parcel;
}

export async function deleteParcel(id: string, organizationId: string) {
  const supabase = createClient();

  const { error } = await supabase
    .from("parcels")
    .delete()
    .eq("id", id)
    .eq("organization_id", organizationId);

  if (error) throw error;
  return true;
}

export async function getParcelHistory(parcelId: string, organizationId: string) {
  const supabase = createClient();

  // First verify the parcel belongs to the organization
  const { data: parcel, error: parcelError } = await supabase
    .from("parcels")
    .select("id")
    .eq("id", parcelId)
    .eq("organization_id", organizationId)
    .single();

  if (parcelError || !parcel) {
    throw new Error("Parcel not found or access denied");
  }

  const { data, error } = await supabase
    .from("parcel_history")
    .select(`
      *,
      changed_by_user:profiles!parcel_history_changed_by_fkey(id, full_name, email)
    `)
    .eq("parcel_id", parcelId)
    .order("changed_at", { ascending: false });

  if (error) throw error;
  return data;
}

export async function searchParcelsByLocation(
  organizationId: string,
  center: { lat: number; lng: number },
  radiusKm: number,
  projectId?: string
) {
  const supabase = createClient();

  const { data, error } = await supabase.rpc("search_parcels_nearby", {
    org_id: organizationId,
    center_lat: center.lat,
    center_lng: center.lng,
    radius_meters: radiusKm * 1000,
    proj_id: projectId ?? null,
  });

  if (error) throw error;
  return data as Parcel[];
}