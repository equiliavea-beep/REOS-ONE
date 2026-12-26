"use server";

import { createClient } from "@/lib/supabase/server";
import { getTrialEndsAt } from "./engine";

export type ActionResult = { ok: true; message?: string } | { ok: false; error: string };

async function getOrCreateCustomer(supabase: Awaited<ReturnType<typeof createClient>>, email: string, organizationId?: string | null) {
  const { data: existing } = await supabase
    .from("billing_customers")
    .select("id")
    .eq("email", email)
    .maybeSingle();
  if (existing?.id) return existing.id as string;

  const { data: created, error } = await supabase
    .from("billing_customers")
    .insert({ email, organization_id: organizationId ?? null })
    .select("id")
    .single();
  if (error) throw error;
  return (created as { id: string }).id;
}

/** Démarre l'essai gratuit 72 h pour l'utilisateur connecté (idempotent). */
export async function startTrialAction(organizationId?: string | null): Promise<ActionResult> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user?.email) return { ok: false, error: "not_authenticated" };

    const customerId = await getOrCreateCustomer(supabase, user.email, organizationId ?? null);

    // Idempotent: if an active trial exists, do nothing
    const { data: existing } = await supabase
      .from("billing_trials")
      .select("id,status,ends_at")
      .eq("customer_id", customerId)
      .eq("status", "active")
      .maybeSingle();
    if (existing) return { ok: true, message: "trial_already_active" };

    const startedAt = new Date();
    const endsAt = getTrialEndsAt(startedAt);

    const { data: trial, error: trialErr } = await supabase
      .from("billing_trials")
      .insert({
        customer_id: customerId,
        organization_id: organizationId ?? null,
        status: "active",
        started_at: startedAt.toISOString(),
        ends_at: endsAt.toISOString(),
        plan_code: "trial",
      })
      .select("id")
      .single();
    if (trialErr) return { ok: false, error: trialErr.message };

    const trialId = (trial as { id: string }).id;

    // Also create a subscription in trialing status (no payment)
    const { data: plan } = await supabase
      .from("billing_plans")
      .select("id")
      .eq("code", "trial")
      .maybeSingle();

    await supabase.from("billing_subscriptions").insert({
      customer_id: customerId,
      organization_id: organizationId ?? null,
      plan_id: (plan as { id: string } | null)?.id ?? null,
      status: "trialing",
      billing_cycle: "monthly",
      current_period_start: startedAt.toISOString(),
      current_period_end: endsAt.toISOString(),
      next_billing_date: endsAt.toISOString(),
      trial_id: trialId,
      price_paid: 0,
      currency_code: "EUR",
    });

    await supabase.from("billing_trial_events").insert({
      trial_id: trialId,
      event: "trial_started",
      payload: { started_at: startedAt.toISOString(), ends_at: endsAt.toISOString() },
    });

    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "unknown_error" };
  }
}

/** Demande de changement de formule (enregistre l'intention; le paiement réel est géré par le PSP). */
export async function selectPlanAction(planCode: string, cycle: "monthly" | "annual"): Promise<ActionResult> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user?.email) return { ok: false, error: "not_authenticated" };
    if (planCode === "trial") return { ok: false, error: "trial_not_selectable" };

    const customerId = await getOrCreateCustomer(supabase, user.email, null);
    const { data: plan } = await supabase.from("billing_plans").select("id,code").eq("code", planCode).maybeSingle();
    if (!plan) return { ok: false, error: "plan_not_found" };

    // Record the selection as a billing event (actual subscription activation happens after payment/webhook)
    await supabase.from("billing_events").insert({
      entity_type: "customer",
      entity_id: customerId,
      action: "plan_selected",
      payload: { plan_code: planCode, cycle, requested_at: new Date().toISOString() },
    });

    return { ok: true, message: "plan_selection_recorded" };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "unknown_error" };
  }
}

export async function cancelSubscriptionAction(subscriptionId: string, reason?: string): Promise<ActionResult> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user?.email) return { ok: false, error: "not_authenticated" };

    const { error } = await supabase
      .from("billing_subscriptions")
      .update({ status: "canceled", canceled_at: new Date().toISOString(), canceled_reason: reason ?? null })
      .eq("id", subscriptionId);
    if (error) return { ok: false, error: error.message };

    await supabase.from("billing_subscription_history").insert({
      subscription_id: subscriptionId,
      action: "canceled",
      effective_at: new Date().toISOString(),
      details: { reason: reason ?? null },
    });

    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "unknown_error" };
  }
}


/** Super Admin: activer/d?sactiver une promotion. */
export async function togglePromotionAction(promotionCode: string, isActive: boolean): Promise<ActionResult> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: "not_authenticated" };
    // Role check (super_admin)
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
    if ((profile as { role?: string } | null)?.role !== "super_admin") return { ok: false, error: "forbidden" };

    const { error } = await supabase.from("billing_promotions").update({ is_active: isActive }).eq("code", promotionCode);
    if (error) return { ok: false, error: error.message };
    await supabase.from("billing_events").insert({ entity_type: "promotion", action: isActive ? "promotion_activated" : "promotion_deactivated", payload: { code: promotionCode } });
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "unknown_error" };
  }
}
