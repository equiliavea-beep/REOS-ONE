import { createClient } from "@/lib/supabase/server";
import { isTrialActive, canWrite, type TrialRecord, type SubscriptionRecord } from "./subscription";

/**
 * Vérifie si l'utilisateur courant a le droit d'écrire (création/modification).
 * À appeler dans les server actions / API routes avant toute mutation métier.
 * Règle CAH: après expiration de l'essai, consultation OK, création/modification bloquée.
 */
export async function assertCanWrite(): Promise<{ allowed: boolean; reason?: string }> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user?.email) return { allowed: false, reason: "not_authenticated" };

    const { data: customer } = await supabase
      .from("billing_customers")
      .select("id")
      .eq("email", user.email)
      .maybeSingle();

    // No billing record yet => allow (onboarding) OR treat as no-trial; we allow to avoid blocking first setup.
    if (!customer) return { allowed: true };

    const { data: sub } = await supabase
      .from("billing_subscriptions")
      .select("*")
      .eq("customer_id", (customer as { id: string }).id)
      .in("status", ["active", "trialing", "past_due"])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const { data: trial } = await supabase
      .from("billing_trials")
      .select("*")
      .eq("customer_id", (customer as { id: string }).id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const rawSub = sub as Record<string, unknown> | null;
    const rawTrial = trial as Record<string, unknown> | null;
    const trialRec: TrialRecord | null = rawTrial ? {
      id: String(rawTrial.id),
      customerId: String(rawTrial.customer_id),
      organizationId: (rawTrial.organization_id as string | null) ?? null,
      status: rawTrial.status as TrialRecord["status"],
      startedAt: String(rawTrial.started_at),
      endsAt: String(rawTrial.ends_at),
      planCode: String(rawTrial.plan_code ?? "trial"),
    } : null;
    const subRec: SubscriptionRecord | null = rawSub ? {
      id: String(rawSub.id),
      customerId: String(rawSub.customer_id),
      organizationId: (rawSub.organization_id as string | null) ?? null,
      planCode: String(rawSub.plan_id ?? ""),
      status: rawSub.status as SubscriptionRecord["status"],
      billingCycle: (rawSub.billing_cycle as "monthly" | "annual") ?? "monthly",
      currentPeriodStart: String(rawSub.current_period_start),
      currentPeriodEnd: (rawSub.current_period_end as string | null) ?? null,
      nextBillingDate: (rawSub.next_billing_date as string | null) ?? null,
      trialId: (rawSub.trial_id as string | null) ?? null,
    } : null;
    const ok = canWrite(trialRec, subRec, new Date());
    return ok ? { allowed: true } : { allowed: false, reason: "trial_expired_or_no_active_subscription" };
  } catch {
    // Fail open only when billing is not configured; in prod prefer fail closed.
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      return { allowed: true };
    }
    return { allowed: false, reason: "billing_check_failed" };
  }
}
