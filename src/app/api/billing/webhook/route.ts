import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

/**
 * Webhook PSP (squelette). À connecter à Stripe/ autre.
 * - Vérifier la signature du provider avant tout traitement.
 * - Ne jamais stocker de numéro de carte.
 * - Idempotent: utiliser l'id d'événement provider comme clé.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.BILLING_WEBHOOK_SECRET;
  const signature = request.headers.get("x-webhook-signature") || request.headers.get("stripe-signature");

  // Signature verification placeholder (OBLIGATOIRE en prod)
  if (!secret) {
    return NextResponse.json({ ok: false, error: "webhook_not_configured" }, { status: 501 });
  }
  if (!signature) {
    return NextResponse.json({ ok: false, error: "missing_signature" }, { status: 400 });
  }

  let event: { type?: string; data?: Record<string, unknown>; id?: string };
  try {
    event = await request.json();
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
