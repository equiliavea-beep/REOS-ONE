import { NextResponse } from "next/server";
import { getCurrentUserSubscription } from "@/lib/billing/db";
import { canWrite, remainingTrialHours, type TrialRecord, type SubscriptionRecord } from "@/lib/billing/subscription";

export async function GET() {
  const data = await getCurrentUserSubscription();
  if (!data) {
    return NextResponse.json({ authenticated: false, canWrite: true, trial: null, subscription: null });
  }

  const rawTrial = data.trial as Record<string, unknown> | null;
  const rawSub = data.subscription as Record<string, unknown> | null;

  const trial: TrialRecord | null = rawTrial ? {
    id: String(rawTrial.id),
    customerId: String(rawTrial.customer_id),
    organizationId: (rawTrial.organization_id as string | null) ?? null,
    status: rawTrial.status as TrialRecord["status"],
    startedAt: String(rawTrial.started_at),
    endsAt: String(rawTrial.ends_at),
    planCode: String(rawTrial.plan_code ?? "trial"),
  } : null;

  const subscription: SubscriptionRecord | null = rawSub ? {
    id: String(rawSub.id),
    customerId: String(rawSub.customer_id),
    organizationId: (rawSub.organization_id as string | null) ?? null,
    planCode: String((rawSub.billing_plans as { code?: string } | null)?.code ?? rawSub.plan_id ?? ""),
    status: rawSub.status as SubscriptionRecord["status"],
    billingCycle: (rawSub.billing_cycle as "monthly" | "annual") ?? "monthly",
    currentPeriodStart: String(rawSub.current_period_start),
    currentPeriodEnd: (rawSub.current_period_end as string | null) ?? null,
    nextBillingDate: (rawSub.next_billing_date as string | null) ?? null,
    trialId: (rawSub.trial_id as string | null) ?? null,
  } : null;

  const allowed = canWrite(trial, subscription, new Date());
  const hoursLeft = trial ? remainingTrialHours(trial, new Date()) : null;

  return NextResponse.json({
    authenticated: true,
    canWrite: allowed,
    trial: trial ? { status: trial.status, endsAt: trial.endsAt, hoursLeft } : null,
    subscription: subscription ? { status: subscription.status } : null,
  });
}
