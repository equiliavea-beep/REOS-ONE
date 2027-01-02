import { NextRequest, NextResponse } from "next/server";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createHmac, timingSafeEqual } from "node:crypto";
import {
  fetchSaspayTransactionSafe,
  reconcileSaspayTransaction,
} from "@/lib/billing/checkout";

export const maxDuration = 60;

const SASPAY_TOLERANCE_SECONDS = 300;

/** Comparaison en temps constant de deux chaînes hexadécimales. */
function timingSafeHexEquals(provided: string, expected: string): boolean {
  const a = Buffer.from(provided.toLowerCase(), "utf8");
  const b = Buffer.from(expected.toLowerCase(), "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Vérifie une signature type Stripe : header `t=<ts>,v1=<hex>` (ou `v1=<hex>`),
 * HMAC-SHA256 de `${t}.${rawBody}` avec le secret legacy.
 */
function verifyLegacySignature(header: string, rawBody: string, secret: string): boolean {
  let timestamp: string | null = null;
  const candidates: string[] = [];
  for (const part of header.split(",")) {
    const trimmed = part.trim();
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq);
    const value = trimmed.slice(eq + 1);
    if (key === "t") timestamp = value;
    else if (key === "v1") candidates.push(value);
  }
  if (!timestamp || candidates.length === 0) return false;
  const expected = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex");
  for (const candidate of candidates) {
    const hex = candidate.startsWith("sha256=") ? candidate.slice("sha256=".length) : candidate.replace(/^v1=/, "");
    if (timingSafeHexEquals(hex, expected)) return true;
  }
  return false;
}

/**
 * Vérifie une signature webhook SaSPay :
 * - X-Webhook-Signature: hex HMAC-SHA256(`${X-Webhook-Timestamp}.${rawBody}`)
 * - X-Webhook-Timestamp: Unix secondes, tolérance 5 min
 * - X-Webhook-Event: nom de l'événement
 */
function verifySaspaySignature(
  signatureHeader: string,
  timestampHeader: string,
  rawBody: string,
  secret: string
): boolean {
  const ts = Number(timestampHeader);
  if (!Number.isFinite(ts)) return false;
  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - ts) > SASPAY_TOLERANCE_SECONDS) return false;
  const expected = createHmac("sha256", secret).update(`${timestampHeader}.${rawBody}`).digest("hex");
  const provided = signatureHeader.trim().replace(/^sha256=/i, "");
  return timingSafeHexEquals(provided, expected);
}

function getAdminSupabase(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
}

/**
 * Webhook paiement SaSPay (seul prestataire).
 * - Vérifie la signature SaSPay (X-Webhook-Signature / X-Webhook-Timestamp)
 *   ou l'ancien format Stripe-compatible (rétrocompatibilité tests).
 * - Idempotent : l'identifiant de transaction + type d'événement sert de clé.
 * - Active l'abonnement REOS ONE associé à la commande (checkout) payée.
 */
export async function POST(request: NextRequest) {
  const rawBody = await request.text();

  const saspaySignature = request.headers.get("x-webhook-signature");
  const saspayTimestamp = request.headers.get("x-webhook-timestamp");
  const saspayEventHeader = request.headers.get("x-webhook-event");
  const legacyHeader = request.headers.get("stripe-signature");

  const isSaspayStyle =
    Boolean(saspayTimestamp) ||
    Boolean(saspayEventHeader) ||
    (Boolean(saspaySignature) && !legacyHeader);

  const billingSecret = process.env.BILLING_WEBHOOK_SECRET;
  const saspaySecret = process.env.SAASPAY_WEBHOOK_SECRET || billingSecret;

  if (isSaspayStyle) {
    if (!saspaySecret) {
      return NextResponse.json({ ok: false, error: "webhook_not_configured" }, { status: 501 });
    }
    if (!saspaySignature || !saspayTimestamp) {
      return NextResponse.json({ ok: false, error: "missing_signature" }, { status: 400 });
    }
    if (!verifySaspaySignature(saspaySignature, saspayTimestamp, rawBody, saspaySecret)) {
      return NextResponse.json({ ok: false, error: "invalid_signature" }, { status: 400 });
    }
  } else {
    if (!billingSecret) {
      return NextResponse.json({ ok: false, error: "webhook_not_configured" }, { status: 501 });
    }
    if (!legacyHeader && !saspaySignature) {
      return NextResponse.json({ ok: false, error: "missing_signature" }, { status: 400 });
    }
    if (!verifyLegacySignature((legacyHeader || saspaySignature) as string, rawBody, billingSecret)) {
      return NextResponse.json({ ok: false, error: "invalid_signature" }, { status: 400 });
    }
  }

  let event: {
    id?: string;
    event?: string;
    type?: string;
    data?: Record<string, unknown>;
  };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const supabase = getAdminSupabase();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "server_not_configured" }, { status: 501 });
  }

  const eventName = event.event ?? event.type ?? saspayEventHeader ?? "";
  const data = (event.data ?? {}) as Record<string, unknown>;

  // ---------- Événements natifs SaSPay (enveloppe { event, data }) ----------
  if (event.event || (isSaspayStyle && eventName)) {
    if (eventName === "webhook.test") {
      await supabase.from("billing_events").insert({
        entity_type: "webhook",
        action: "webhook_test_received",
        payload: { provider: "saaspay", received_at: new Date().toISOString() },
      });
      return NextResponse.json({ ok: true });
    }

    const transactionId = String(data.id ?? data.transaction ?? event.id ?? "");
    const dedupeKey =
      eventName.startsWith("transaction.") && transactionId
        ? `saspay:${transactionId}:${eventName}`
        : null;

    if (dedupeKey) {
      const { data: existing } = await supabase
        .from("billing_events")
        .select("id")
        .eq("action", "webhook_processed")
        .contains("payload", { provider_event_id: dedupeKey })
        .maybeSingle();
      if (existing) return NextResponse.json({ ok: true, deduped: true });
    }

    await supabase.from("billing_events").insert({
      entity_type: "webhook",
      action: "webhook_received",
      payload: {
        provider: "saaspay",
        provider_event_id: dedupeKey,
        type: eventName,
        transaction_id: transactionId || null,
      },
    });

    try {
      switch (eventName) {
        case "transaction.success": {
          const tx = transactionId ? await fetchSaspayTransactionSafe(transactionId) : null;
          const result = await reconcileSaspayTransaction(supabase, {
            transactionId: transactionId || null,
            transactionDescription: tx?.description ?? null,
          });
          await supabase.from("billing_events").insert({
            entity_type: "webhook",
            action: "payment_reconciled",
            payload: {
              provider: "saaspay",
              transaction_id: transactionId || null,
              reference: tx?.reference ?? (data.reference as string | undefined) ?? null,
              amount: tx?.amount ?? Number(data.amount ?? 0),
              currency: tx?.currency ?? String(data.currency ?? "EUR"),
              activated_refs: result.activatedRefs,
            },
          });
          break;
        }
        case "transaction.failed":
        case "transaction.cancelled": {
          // La commande locale reste en attente ; la confirmation (page de retour
          // ou statut SaSPay) la basculera en échec/annulée.
          await supabase.from("billing_events").insert({
            entity_type: "webhook",
            action: "payment_failed_notified",
            payload: {
              provider: "saaspay",
              transaction_id: transactionId || null,
              event: eventName,
              reason: String(data.reason ?? data.failure_reason ?? eventName),
            },
          });
          break;
        }
        default:
          break;
      }
    } catch (error) {
      console.error("[billing/webhook] processing failed:", error);
      return NextResponse.json({ ok: false, error: "processing_failed" }, { status: 500 });
    }

    if (dedupeKey) {
      await supabase.from("billing_events").insert({
        entity_type: "webhook",
        action: "webhook_processed",
        payload: { provider_event_id: dedupeKey, processed_at: new Date().toISOString() },
      });
    }
    return NextResponse.json({ ok: true });
  }

  // ---------- Ancien format interne (rétrocompatibilité) ----------
  if (event.id) {
    const { data: existing } = await supabase
      .from("billing_events")
      .select("id")
      .eq("action", "webhook_received")
      .contains("payload", { provider_event_id: event.id })
      .maybeSingle();
    if (existing) return NextResponse.json({ ok: true, deduped: true });
  }

  await supabase.from("billing_events").insert({
    entity_type: "webhook",
    action: "webhook_received",
    payload: { provider_event_id: event.id ?? null, type: event.type ?? null },
  });

  switch (event.type) {
    case "payment.succeeded":
    case "saaspay.payment.succeeded": {
      const paid = (data as { paid_at?: string }).paid_at;
      await supabase.from("billing_payments").insert({
        status: "succeeded",
        amount: Number(data.amount ?? 0),
        currency_code: String(data.currency ?? "EUR"),
        provider: String(data.provider ?? "saaspay"),
        transaction_reference: String(data.reference ?? event.id ?? ""),
        paid_at: paid ? new Date(paid).toISOString() : new Date().toISOString(),
        subscription_id: (data.subscription_id as string) ?? null,
        invoice_id: (data.invoice_id as string) ?? null,
      });
      if (data.subscription_id) {
        await supabase
          .from("billing_subscriptions")
          .update({ status: "active" })
          .eq("id", data.subscription_id);
      }
      break;
    }
    case "payment.failed": {
      await supabase.from("billing_payments").insert({
        status: "failed",
        amount: Number(data.amount ?? 0),
        currency_code: String(data.currency ?? "EUR"),
        provider: String(data.provider ?? "saaspay"),
        transaction_reference: String(data.reference ?? event.id ?? ""),
        failure_reason: String(data.reason ?? "unknown"),
        subscription_id: (data.subscription_id as string) ?? null,
        invoice_id: (data.invoice_id as string) ?? null,
      });
      if (data.subscription_id) {
        await supabase
          .from("billing_subscriptions")
          .update({ status: "past_due" })
          .eq("id", data.subscription_id);
      }
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ ok: true });
}
