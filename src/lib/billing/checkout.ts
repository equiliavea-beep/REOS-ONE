import "server-only";

import { randomBytes } from "node:crypto";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { ensureOrganization } from "@/lib/org/ensure";
import { getPlan } from "./catalog";
import { getEffectiveAnnualTotal, getEffectiveMonthlyPrice } from "./engine";
import {
  createSaspayCheckoutSession,
  getSaspayCheckoutStatus,
  getSaspayTransaction,
} from "./saspay";

export type CheckoutCycle = "monthly" | "annual";

export type CheckoutEventStatus =
  | "pending"
  | "processing"
  | "paid"
  | "failed"
  | "cancelled"
  | "expired";

export interface CheckoutEventPayload {
  ref: string;
  provider: "saaspay";
  session_id: string;
  checkout_url: string;
  plan_code: string;
  cycle: CheckoutCycle;
  amount: number;
  currency: string;
  customer_id: string;
  organization_id: string | null;
  email: string;
  status: CheckoutEventStatus;
  created_at: string;
  transaction_id?: string | null;
  subscription_id?: string | null;
  invoice_id?: string | null;
  payment_id?: string | null;
  paid_at?: string | null;
  last_error?: string | null;
}

interface CheckoutEventRow {
  id: string;
  entity_type: string | null;
  entity_id: string | null;
  action: string;
  payload: CheckoutEventPayload;
  created_at: string;
}

export type ConfirmResult = {
  status: "paid" | "pending" | "processing" | "failed" | "cancelled" | "expired" | "not_found";
  ref?: string;
  subscriptionId?: string | null;
  planCode?: string;
  cycle?: CheckoutCycle;
};

const CHECKOUT_ACTION = "checkout_created";
const CHECKOUT_REF_PATTERN = /REOS-[A-Z0-9]+-[A-Z0-9]+/;

function generateCheckoutRef(): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = randomBytes(4).toString("hex").toUpperCase();
  return `REOS-${stamp}-${rand}`;
}

function isValidCycle(value: string): value is CheckoutCycle {
  return value === "monthly" || value === "annual";
}

/** Calcule le montant serveur (jamais fourni par le client). */
export function computePlanAmount(
  planCode: string,
  cycle: CheckoutCycle
): { amount: number; planName: string } | null {
  const plan = getPlan(planCode);
  if (!plan) return null;
  if (plan.billingCycle === "trial" || plan.billingCycle === "custom") return null;
  const amount = cycle === "annual" ? getEffectiveAnnualTotal(plan) : getEffectiveMonthlyPrice(plan);
  if (amount === null || !Number.isFinite(amount) || amount <= 0) return null;
  return { amount: Math.round(amount * 100) / 100, planName: plan.name };
}

export function isSelectablePaidPlan(planCode: string): boolean {
  const plan = getPlan(planCode);
  return Boolean(plan && plan.billingCycle !== "trial" && plan.billingCycle !== "custom");
}

async function getOrCreateBillingCustomer(
  admin: SupabaseClient,
  email: string,
  organizationId: string | null
): Promise<string> {
  const normalizedEmail = email.trim().toLowerCase();
  const { data: existing } = await admin
    .from("billing_customers")
    .select("id, organization_id")
    .eq("email", normalizedEmail)
    .maybeSingle();

  if (existing?.id) {
    if (organizationId && !existing.organization_id) {
      await admin
        .from("billing_customers")
        .update({ organization_id: organizationId, updated_at: new Date().toISOString() })
        .eq("id", existing.id);
    }
    return existing.id as string;
  }

  const { data: created, error } = await admin
    .from("billing_customers")
    .insert({
      email: normalizedEmail,
      organization_id: organizationId,
      country: "FR",
      currency_code: "EUR",
    })
    .select("id")
    .single();
  if (error || !created?.id) {
    throw new Error(`CUSTOMER_CREATE_FAILED: ${error?.message ?? "unknown"}`);
  }
  return created.id as string;
}

/** Crée une session de checkout SaSPay et trace la commande en attente dans billing_events. */
export async function createSubscriptionCheckout(input: {
  user: User;
  planCode: string;
  cycle: string;
  locale: string;
  origin: string;
}): Promise<{ checkoutUrl: string; ref: string; sessionId: string }> {
  const { user, locale, origin } = input;
  if (!user.email) throw new Error("not_authenticated");
  if (!isSelectablePaidPlan(input.planCode)) throw new Error("plan_not_found");
  if (!isValidCycle(input.cycle)) throw new Error("invalid_cycle");

  const cycle = input.cycle;
  const pricing = computePlanAmount(input.planCode, cycle);
  if (!pricing) throw new Error("plan_not_payable");

  const admin = createAdminClient();
  const membership = await ensureOrganization(admin, user);
  const customerId = await getOrCreateBillingCustomer(admin, user.email, membership.organizationId);

  const ref = generateCheckoutRef();
  const safeLocale = /^[a-z]{2}$/.test(locale) ? locale : "fr";
  const returnUrl = `${origin}/${safeLocale}/subscribe/success?ref=${encodeURIComponent(ref)}&plan=${encodeURIComponent(input.planCode)}&cycle=${cycle}`;

  const meta = (user.user_metadata ?? {}) as { full_name?: string; name?: string; first_name?: string };
  const customerName =
    meta.full_name?.trim() ||
    meta.name?.trim() ||
    meta.first_name?.trim() ||
    user.email.split("@")[0] ||
    "Client REOS ONE";

  const description = `REOS ONE — ${pricing.planName} (${cycle === "annual" ? "annuel" : "mensuel"}) — ${ref}`;

  const session = await createSaspayCheckoutSession({
    amount: pricing.amount.toFixed(2),
    currency: "EUR",
    description,
    customer_email: user.email,
    customer_name: customerName,
    return_url: returnUrl,
    metadata: {
      reos_ref: ref,
      plan_code: input.planCode,
      cycle,
      organization_id: membership.organizationId,
      customer_id: customerId,
    },
  });

  if (!session?.id || !session?.checkout_url) {
    throw new Error("SASPAY_INVALID_RESPONSE");
  }

  const payload: CheckoutEventPayload = {
    ref,
    provider: "saaspay",
    session_id: session.id,
    checkout_url: session.checkout_url,
    plan_code: input.planCode,
    cycle,
    amount: pricing.amount,
    currency: "EUR",
    customer_id: customerId,
    organization_id: membership.organizationId,
    email: user.email.toLowerCase(),
    status: "pending",
    created_at: new Date().toISOString(),
  };

  // La trace de commande est indispensable au rapprochement du paiement :
  // on réessaie une fois, puis on échoue côté client (la session SaSPay non
  // payée expirera sans conséquence financière).
  let eventError: { message: string } | null = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    const result = await admin.from("billing_events").insert({
      entity_type: "customer",
      entity_id: customerId,
      action: CHECKOUT_ACTION,
      payload,
    });
    eventError = result.error ? { message: result.error.message } : null;
    if (!eventError) break;
    console.error(`[billing/checkout] event insert attempt ${attempt + 1} failed:`, eventError.message);
    if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 600));
  }
  if (eventError) {
    throw new Error(`ORDER_PERSIST_FAILED: ${eventError.message}`);
  }

  return { checkoutUrl: session.checkout_url, ref, sessionId: session.id };
}

async function findCheckoutEventByRef(
  admin: SupabaseClient,
  ref: string
): Promise<CheckoutEventRow | null> {
  const { data } = await admin
    .from("billing_events")
    .select("id, entity_type, entity_id, action, payload, created_at")
    .eq("action", CHECKOUT_ACTION)
    .contains("payload", { ref })
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return (data as CheckoutEventRow | null) ?? null;
}

async function updateEventPayload(
  admin: SupabaseClient,
  eventId: string,
  payload: CheckoutEventPayload
): Promise<void> {
  await admin.from("billing_events").update({ payload }).eq("id", eventId);
}

function createInvoiceNumber(ref: string): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const tail = ref.replace(/^REOS-/, "").replace(/[^A-Z0-9]/g, "").slice(-10);
  return `REOS-${y}${m}-${tail}`;
}

function addPeriod(start: Date, cycle: CheckoutCycle): Date {
  const end = new Date(start.getTime());
  if (cycle === "annual") {
    end.setUTCFullYear(end.getUTCFullYear() + 1);
  } else {
    end.setUTCMonth(end.getUTCMonth() + 1);
  }
  return end;
}

function isPaidStatus(status?: string | null, transactionStatus?: string | null): boolean {
  return status?.toUpperCase() === "PAID" || transactionStatus?.toUpperCase() === "SUCCESS";
}

function mapFailureStatus(status?: string | null, transactionStatus?: string | null): CheckoutEventStatus {
  const s = (transactionStatus || status || "").toUpperCase();
  if (s === "CANCELLED" || s === "CANCELED") return "cancelled";
  if (s === "EXPIRED") return "expired";
  return "failed";
}

/**
 * Active un abonnement payé de façon idempotente :
 * - claim atomique de l'événement (pending -> processing)
 * - abonnement actif + facture + paiement + transaction + historique
 * - événement marqué paid avec les identifiants créés.
 */
async function activateCheckout(
  admin: SupabaseClient,
  event: CheckoutEventRow,
  paidInfo: { transactionId?: string | null; paidAt?: string | null }
): Promise<ConfirmResult> {
  const payload = event.payload;
  if (payload.status === "paid" && payload.subscription_id) {
    return {
      status: "paid",
      ref: payload.ref,
      subscriptionId: payload.subscription_id,
      planCode: payload.plan_code,
      cycle: payload.cycle,
    };
  }

  // Claim atomique : seule une occurrence passe de pending à processing.
  const processingPayload: CheckoutEventPayload = {
    ...payload,
    status: "processing",
    last_error: null,
  };
  const { data: claimedRows, error: claimError } = await admin
    .from("billing_events")
    .update({ payload: processingPayload })
    .eq("id", event.id)
    .contains("payload", { ref: payload.ref, status: "pending" })
    .select("id");

  if (claimError) throw new Error(`CHECKOUT_CLAIM_FAILED: ${claimError.message}`);

  if (!claimedRows || claimedRows.length === 0) {
    const fresh = await admin
      .from("billing_events")
      .select("id, payload")
      .eq("id", event.id)
      .maybeSingle();
    const freshPayload = (fresh.data as { payload?: CheckoutEventPayload } | null)?.payload;
    if (freshPayload?.status === "paid") {
      return {
        status: "paid",
        ref: freshPayload.ref,
        subscriptionId: freshPayload.subscription_id ?? null,
        planCode: freshPayload.plan_code,
        cycle: freshPayload.cycle,
      };
    }
    return { status: "processing", ref: payload.ref, planCode: payload.plan_code, cycle: payload.cycle };
  }

  try {
    const { data: planRow } = await admin
      .from("billing_plans")
      .select("id, code")
      .eq("code", payload.plan_code)
      .maybeSingle();
    if (!planRow?.id) throw new Error("PLAN_NOT_FOUND");

    const paidAtDate = paidInfo.paidAt ? new Date(paidInfo.paidAt) : new Date();
    const periodStart = Number.isNaN(paidAtDate.getTime()) ? new Date() : paidAtDate;
    const periodEnd = addPeriod(periodStart, payload.cycle);
    const reference = paidInfo.transactionId || payload.transaction_id || payload.session_id;

    const { data: sub, error: subError } = await admin
      .from("billing_subscriptions")
      .insert({
        customer_id: payload.customer_id,
        organization_id: payload.organization_id,
        plan_id: planRow.id,
        status: "active",
        billing_cycle: payload.cycle,
        current_period_start: periodStart.toISOString(),
        current_period_end: periodEnd.toISOString(),
        next_billing_date: periodEnd.toISOString(),
        price_paid: payload.amount,
        currency_code: payload.currency,
      })
      .select("id")
      .single();
    if (subError || !sub?.id) {
      throw new Error(`SUBSCRIPTION_CREATE_FAILED: ${subError?.message ?? "unknown"}`);
    }
    const subscriptionId = sub.id as string;

    // À partir d'ici l'abonnement existe : on fait le reste en best-effort
    // et on marque l'événement payé pour ne jamais double-activer.
    let invoiceId: string | null = null;
    let paymentId: string | null = null;

    try {
      const { data: invoice } = await admin
        .from("billing_invoices")
        .insert({
          subscription_id: subscriptionId,
          customer_id: payload.customer_id,
          number: createInvoiceNumber(payload.ref),
          issue_date: periodStart.toISOString().slice(0, 10),
          due_date: periodStart.toISOString().slice(0, 10),
          amount: payload.amount,
          currency_code: payload.currency,
          status: "paid",
          line_items: [
            {
              description: `Abonnement REOS ONE — ${payload.plan_code} (${payload.cycle})`,
              quantity: 1,
              unit_amount: payload.amount,
              total: payload.amount,
            },
          ],
        })
        .select("id")
        .single();
      invoiceId = (invoice?.id as string | undefined) ?? null;
    } catch (error) {
      console.error("[billing/checkout] invoice insert failed:", error);
    }

    try {
      const { data: payment } = await admin
        .from("billing_payments")
        .insert({
          invoice_id: invoiceId,
          subscription_id: subscriptionId,
          amount: payload.amount,
          currency_code: payload.currency,
          status: "succeeded",
          method: "saaspay",
          provider: "saaspay",
          transaction_reference: reference,
          paid_at: periodStart.toISOString(),
        })
        .select("id")
        .single();
      paymentId = (payment?.id as string | undefined) ?? null;
    } catch (error) {
      console.error("[billing/checkout] payment insert failed:", error);
    }

    try {
      await admin.from("billing_transactions").insert({
        type: "payment",
        reference,
        amount: payload.amount,
        currency_code: payload.currency,
        status: "completed",
        related_invoice_id: invoiceId,
        related_subscription_id: subscriptionId,
        metadata: {
          provider: "saaspay",
          checkout_ref: payload.ref,
          checkout_session_id: payload.session_id,
          transaction_id: paidInfo.transactionId ?? null,
          plan_code: payload.plan_code,
          cycle: payload.cycle,
        },
      });
    } catch (error) {
      console.error("[billing/checkout] transaction insert failed:", error);
    }

    try {
      await admin.from("billing_subscription_history").insert({
        subscription_id: subscriptionId,
        action: "created",
        to_plan_id: planRow.id,
        effective_at: periodStart.toISOString(),
        details: {
          checkout_ref: payload.ref,
          provider: "saaspay",
          session_id: payload.session_id,
          transaction_id: paidInfo.transactionId ?? null,
        },
      });
    } catch (error) {
      console.error("[billing/checkout] history insert failed:", error);
    }

    // Essai en cours converti en abonnement payant
    try {
      await admin
        .from("billing_trials")
        .update({ status: "converted", updated_at: new Date().toISOString() })
        .eq("customer_id", payload.customer_id)
        .eq("status", "active");
    } catch (error) {
      console.error("[billing/checkout] trial conversion failed:", error);
    }

    const paidPayload: CheckoutEventPayload = {
      ...payload,
      status: "paid",
      transaction_id: paidInfo.transactionId ?? payload.transaction_id ?? null,
      subscription_id: subscriptionId,
      invoice_id: invoiceId,
      payment_id: paymentId,
      paid_at: periodStart.toISOString(),
      last_error: null,
    };
    await updateEventPayload(admin, event.id, paidPayload);

    await admin.from("billing_events").insert({
      entity_type: "subscription",
      entity_id: subscriptionId,
      action: "subscription_activated",
      payload: {
        checkout_ref: payload.ref,
        plan_code: payload.plan_code,
        cycle: payload.cycle,
        amount: payload.amount,
        currency: payload.currency,
        provider: "saaspay",
        session_id: payload.session_id,
        transaction_id: paidInfo.transactionId ?? null,
      },
    });

    return {
      status: "paid",
      ref: payload.ref,
      subscriptionId,
      planCode: payload.plan_code,
      cycle: payload.cycle,
    };
  } catch (error) {
    // Relâche le verrou pour permettre un nouvel essai (webhook / polling).
    await updateEventPayload(admin, event.id, {
      ...payload,
      status: "pending",
      last_error: error instanceof Error ? error.message.slice(0, 300) : "unknown_error",
    });
    throw error;
  }
}

/**
 * Vérifie une commande auprès de SaSPay et l'active si elle est payée.
 * Utilisé par la page de retour (polling) et par le webhook.
 */
export async function confirmCheckoutRef(
  admin: SupabaseClient,
  ref: string
): Promise<ConfirmResult> {
  const event = await findCheckoutEventByRef(admin, ref);
  if (!event?.payload?.session_id) return { status: "not_found" };

  const payload = event.payload;
  if (payload.status === "paid") {
    return {
      status: "paid",
      ref: payload.ref,
      subscriptionId: payload.subscription_id ?? null,
      planCode: payload.plan_code,
      cycle: payload.cycle,
    };
  }

  const status = await getSaspayCheckoutStatus(payload.session_id);
  const transactionId = status.transaction_id ?? null;

  if (isPaidStatus(status.status, status.transaction_status)) {
    return activateCheckout(admin, event, {
      transactionId,
      paidAt: null,
    });
  }

  const upper = (status.status || status.transaction_status || "").toUpperCase();
  if (["FAILED", "CANCELLED", "CANCELED", "EXPIRED"].includes(upper)) {
    const failedStatus = mapFailureStatus(status.status, status.transaction_status);
    if (payload.status === "pending") {
      await updateEventPayload(admin, event.id, {
        ...payload,
        status: failedStatus,
        transaction_id: transactionId,
      });
    }
    return { status: failedStatus, ref: payload.ref, planCode: payload.plan_code, cycle: payload.cycle };
  }

  // Toujours en attente : mémorise l'id de transaction s'il est déjà connu.
  if (transactionId && transactionId !== payload.transaction_id && payload.status === "pending") {
    await updateEventPayload(admin, event.id, { ...payload, transaction_id: transactionId });
  }
  return { status: "pending", ref: payload.ref, planCode: payload.plan_code, cycle: payload.cycle };
}

/** Confirmation côté utilisateur connecté (page de retour) : vérifie le propriétaire. */
export async function confirmCheckoutForUser(user: User, ref: string): Promise<ConfirmResult> {
  if (!user.email) return { status: "not_found" };
  const admin = createAdminClient();
  const event = await findCheckoutEventByRef(admin, ref);
  if (!event?.payload?.session_id) return { status: "not_found" };
  if (event.payload.email.toLowerCase() !== user.email.toLowerCase()) {
    return { status: "not_found" };
  }
  return confirmCheckoutRef(admin, ref);
}

/**
 * Rapproche un événement transaction.* SaSPay des commandes en attente :
 * 1. cherche la référence REOS-... dans la description de la transaction ;
 * 2. sinon parcourt les commandes en attente récentes et interroge SaSPay.
 */
export async function reconcileSaspayTransaction(
  admin: SupabaseClient,
  input: { transactionId?: string | null; transactionDescription?: string | null }
): Promise<{ activatedRefs: string[] }> {
  const activatedRefs: string[] = [];
  const seen = new Set<string>();

  const tryConfirm = async (ref: string) => {
    if (seen.has(ref)) return;
    seen.add(ref);
    try {
      const result = await confirmCheckoutRef(admin, ref);
      if (result.status === "paid" && result.ref) activatedRefs.push(result.ref);
    } catch (error) {
      console.error(`[billing/webhook] confirm ${ref} failed:`, error);
    }
  };

  const descRef = input.transactionDescription?.match(CHECKOUT_REF_PATTERN)?.[0];
  if (descRef) {
    await tryConfirm(descRef);
    return { activatedRefs };
  }

  // Pas de référence dans la description : scan des commandes en attente < 48 h.
  const since = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();
  const { data: events } = await admin
    .from("billing_events")
    .select("id, payload")
    .eq("action", CHECKOUT_ACTION)
    .contains("payload", { status: "pending" })
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(25);

  for (const row of (events ?? []) as Array<{ id: string; payload: CheckoutEventPayload }>) {
    const ref = row.payload?.ref;
    if (!ref) continue;
    try {
      const status = await getSaspayCheckoutStatus(row.payload.session_id);
      if (!isPaidStatus(status.status, status.transaction_status)) continue;
      if (input.transactionId && status.transaction_id && status.transaction_id !== input.transactionId) {
        // Une autre transaction payée : on l'active quand même, elle est valide.
      }
      await tryConfirm(ref);
    } catch (error) {
      console.error(`[billing/webhook] status ${row.payload.session_id} failed:`, error);
    }
  }

  return { activatedRefs };
}

/** Récupère la transaction SaSPay (description, montants) pour le rapprochement webhook. */
export async function fetchSaspayTransactionSafe(
  transactionId: string
): Promise<{ id: string; description?: string; reference?: string; status?: string; amount?: number; currency?: string } | null> {
  try {
    const tx = await getSaspayTransaction(transactionId);
    return {
      id: tx.id,
      description: tx.description,
      reference: tx.reference,
      status: tx.status,
      amount: tx.requested_amount ? Number(tx.requested_amount) : undefined,
      currency: tx.currency,
    };
  } catch (error) {
    console.error("[billing/webhook] transaction fetch failed:", error);
    return null;
  }
}
