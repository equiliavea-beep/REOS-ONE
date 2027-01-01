import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Vérifie une signature type Stripe : header `t=<ts>,v1=<hex>` (ou `v1=<hex>`),
 * HMAC-SHA256 de `${t}.${rawBody}` avec BILLING_WEBHOOK_SECRET.
 */
function verifySignature(header: string, rawBody: string, secret: string): boolean {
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
    if (hex.length === expected.length && timingSafeEqual(Buffer.from(hex, "utf8"), Buffer.from(expected, "utf8"))) {
      return true;
    }
  }
  return false;
}

/**
 * Webhook PSP. À connecter à Stripe/ autre.
 * - Signature vérifiée (Stripe-compatible) avant tout traitement.
 * - Ne jamais stocker de numéro de carte.
 * - Idempotent: utiliser l'id d'événement provider comme clé.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.BILLING_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ ok: false, error: "webhook_not_configured" }, { status: 501 });
  }
  const signature = request.headers.get("x-webhook-signature") || request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ ok: false, error: "missing_signature" }, { status: 400 });
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }
  if (!verifySignature(signature, rawBody, secret)) {
    return NextResponse.json({ ok: false, error: "invalid_signature" }, { status: 400 });
  }

  let event: { type?: string; data?: Record<string, unknown>; id?: string };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  // Service role client for webhook writes (bypasses RLS; server-only)
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    return NextResponse.json({ ok: false, error: "server_not_configured" }, { status: 501 });
  }
  const supabase = createClient(url, serviceKey);

  // Idempotency record
  if (event.id) {
    const { data: existing } = await supabase.from("billing_events").select("id").eq("action", "webhook_received").contains("payload", { provider_event_id: event.id }).maybeSingle();
    if (existing) return NextResponse.json({ ok: true, deduped: true });
  }

  await supabase.from("billing_events").insert({ entity_type: "webhook", action: "webhook_received", payload: { provider_event_id: event.id ?? null, type: event.type ?? null } });

  // Minimal event handling (extend per provider)
  switch (event.type) {
    case "payment.succeeded": {
      const d = event.data ?? {};
      await supabase.from("billing_payments").insert({
        status: "succeeded",
        amount: Number(d.amount ?? 0),
        currency_code: String(d.currency ?? "EUR"),
        provider: String(d.provider ?? "unknown"),
        transaction_reference: String(d.reference ?? event.id ?? ""),
        paid_at: new Date().toISOString(),
        subscription_id: (d.subscription_id as string) ?? null,
        invoice_id: (d.invoice_id as string) ?? null,
      });
      if (d.subscription_id) {
        await supabase.from("billing_subscriptions").update({ status: "active" }).eq("id", d.subscription_id);
      }
      break;
    }
    case "payment.failed": {
      const d = event.data ?? {};
      await supabase.from("billing_payments").insert({
        status: "failed",
        amount: Number(d.amount ?? 0),
        currency_code: String(d.currency ?? "EUR"),
        provider: String(d.provider ?? "unknown"),
        transaction_reference: String(d.reference ?? event.id ?? ""),
        failure_reason: String(d.reason ?? "unknown"),
        subscription_id: (d.subscription_id as string) ?? null,
        invoice_id: (d.invoice_id as string) ?? null,
      });
      if (d.subscription_id) {
        await supabase.from("billing_subscriptions").update({ status: "past_due" }).eq("id", d.subscription_id);
      }
      break;
    }
    case "saaspay.payment.succeeded": {
      const d = event.data ?? {};
      const paid = (d as { paid_at?: string }).paid_at;
      await supabase.from("billing_payments").insert({
        status: "succeeded",
        amount: Number(d.amount ?? 0),
        currency_code: String(d.currency ?? "EUR"),
        provider: String(d.provider ?? "saaspay"),
        transaction_reference: String(d.reference ?? event.id ?? ""),
        paid_at: paid ? new Date(paid).toISOString() : new Date().toISOString(),
        subscription_id: (d.subscription_id as string) ?? null,
        invoice_id: (d.invoice_id as string) ?? null,
      });
      if (d.subscription_id) {
        await supabase.from("billing_subscriptions").update({ status: "active" }).eq("id", d.subscription_id);
      }
      break;
    }
    default:
      // unhandled event type recorded above
      break;
  }

  return NextResponse.json({ ok: true });
}
