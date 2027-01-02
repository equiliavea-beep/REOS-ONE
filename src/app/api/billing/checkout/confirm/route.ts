import { NextRequest, NextResponse } from "next/server";
import { getRequestUser } from "@/lib/auth/request-user";
import { confirmCheckoutForUser } from "@/lib/billing/checkout";

export const maxDuration = 60;

const REF_PATTERN = /^REOS-[A-Z0-9]+-[A-Z0-9]+$/;

/**
 * Confirme une commande SaSPay côté serveur (page de retour après paiement).
 * Vérifie l'utilisateur connecté, interroge SaSPay puis active l'abonnement
 * si la session est payée. Idempotent (le webhook peut arriver en parallèle).
 */
export async function POST(request: NextRequest) {
  const user = await getRequestUser(request);
  if (!user?.email) {
    return NextResponse.json({ status: "unauthenticated" }, { status: 401 });
  }

  let ref = new URL(request.url).searchParams.get("ref") ?? "";
  try {
    const body = (await request.json()) as { ref?: string } | null;
    if (body?.ref) ref = body.ref;
  } catch {
    // corps optionnel
  }

  if (!ref || !REF_PATTERN.test(ref)) {
    return NextResponse.json({ status: "not_found" }, { status: 404 });
  }

  try {
    const result = await confirmCheckoutForUser(user, ref);
    if (result.status === "not_found") {
      return NextResponse.json(result, { status: 404 });
    }
    return NextResponse.json(result);
  } catch (error) {
    console.error("[billing/checkout/confirm] failed:", error);
    const message = error instanceof Error ? error.message : "unknown_error";
    const providerIssue = message.startsWith("SASPAY_");
    return NextResponse.json(
      { status: "pending", error: providerIssue ? "payment_provider_unavailable" : "confirm_failed" },
      { status: providerIssue ? 502 : 500 }
    );
  }
}
