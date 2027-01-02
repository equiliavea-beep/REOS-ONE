import { NextRequest, NextResponse } from "next/server";
import { getRequestUser } from "@/lib/auth/request-user";
import { createSubscriptionCheckout, isSelectablePaidPlan } from "@/lib/billing/checkout";

export const maxDuration = 60;

/**
 * Crée une session de paiement hébergée SaSPay pour l'utilisateur connecté.
 * Le montant est toujours calculé côté serveur à partir du catalogue.
 */
export async function POST(request: NextRequest) {
  const user = await getRequestUser(request);
  if (!user?.email) {
    return NextResponse.json({ ok: false, error: "not_authenticated" }, { status: 401 });
  }

  let body: { planCode?: unknown; cycle?: unknown; locale?: unknown } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const planCode = typeof body.planCode === "string" ? body.planCode : "";
  if (!isSelectablePaidPlan(planCode)) {
    return NextResponse.json({ ok: false, error: "plan_not_found" }, { status: 400 });
  }

  const cycle = body.cycle === "annual" ? "annual" : body.cycle === "monthly" ? "monthly" : null;
  if (!cycle) {
    return NextResponse.json({ ok: false, error: "invalid_cycle" }, { status: 400 });
  }

  const localeRaw = typeof body.locale === "string" ? body.locale : "fr";
  const locale = /^[a-z]{2}$/.test(localeRaw) ? localeRaw : "fr";

  const url = new URL(request.url);
  const proto = request.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? url.host;
  const origin = `${proto}://${host}`;

  try {
    const result = await createSubscriptionCheckout({
      user,
      planCode,
      cycle,
      locale,
      origin,
    });
    return NextResponse.json(
      { ok: true, checkoutUrl: result.checkoutUrl, ref: result.ref },
      { status: 201 }
    );
  } catch (error) {
    const raw = error instanceof Error ? error.message : "unknown_error";
    console.error("[billing/checkout] create failed:", raw);
    if (raw === "SASPAY_NOT_CONFIGURED") {
      return NextResponse.json({ ok: false, error: "payment_not_configured" }, { status: 503 });
    }
    if (raw.startsWith("SASPAY_")) {
      return NextResponse.json({ ok: false, error: "payment_provider_unavailable" }, { status: 502 });
    }
    return NextResponse.json({ ok: false, error: "checkout_failed" }, { status: 500 });
  }
}
