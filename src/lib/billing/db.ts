import { createClient } from "@/lib/supabase/server";
import type { Plan } from "./catalog";
import { PLANS } from "./catalog";

export type DbPlanRow = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  is_active: boolean;
  billing_cycle: string;
  price_monthly: number | null;
  price_annual: number | null;
  old_price_monthly: number | null;
  trial_days: number | null;
  sort_order: number;
};

export async function fetchPlansFromDb(): Promise<Plan[] | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("billing_plans")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return null;
    // Map DB rows to Plan shape (features/limits would need joins; fall back to catalog for those)
    return (data as DbPlanRow[]).map((row) => {
      const fallback = PLANS.find((p) => p.code === row.code);
      return {
        code: row.code,
        name: row.name,
        description: row.description ?? fallback?.description ?? "",
        billingCycle: (row.billing_cycle as Plan["billingCycle"]) ?? fallback?.billingCycle ?? "monthly",
        priceMonthly: row.price_monthly !== null ? Number(row.price_monthly) : (fallback?.priceMonthly ?? null),
        priceAnnual: row.price_annual !== null ? Number(row.price_annual) : (fallback?.priceAnnual ?? null),
        oldPriceMonthly: row.old_price_monthly !== null ? Number(row.old_price_monthly) : (fallback?.oldPriceMonthly ?? null),
        trialDays: row.trial_days !== null ? Number(row.trial_days) : (fallback?.trialDays ?? null),
        features: fallback?.features ?? [],
        limits: fallback?.limits ?? { maxUsers: null, maxProjects: null, maxStorageGb: null, maxAiCredits: null },
      } satisfies Plan;
    });
  } catch {
    return null;
  }
}

export async function getCurrentUserSubscription() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user?.email) return null;

    const { data: customer } = await supabase
      .from("billing_customers")
      .select("id")
      .eq("email", user.email)
      .maybeSingle();
    if (!customer) return null;

    const { data: sub } = await supabase
      .from("billing_subscriptions")
      .select("*, billing_plans(code,name)")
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

    return { customer, subscription: sub, trial };
  } catch {
    return null;
  }
}

export async function getAdminBillingOverview() {
  try {
    const supabase = await createClient();
    const [plans, subs, trials, invoices, payments, promos] = await Promise.all([
      supabase.from("billing_plans").select("id,code,name,price_monthly,price_annual,is_active").order("sort_order"),
      supabase.from("billing_subscriptions").select("id,status,plan_id,customer_id,current_period_end,next_billing_date,billing_cycle").order("created_at", { ascending: false }).limit(50),
      supabase.from("billing_trials").select("id,status,started_at,ends_at,customer_id").order("created_at", { ascending: false }).limit(50),
      supabase.from("billing_invoices").select("id,number,status,amount,currency_code,issue_date").order("issue_date", { ascending: false }).limit(50),
      supabase.from("billing_payments").select("id,status,amount,currency_code,paid_at,provider").order("created_at", { ascending: false }).limit(50),
      supabase.from("billing_promotions").select("id,code,discount_percent,old_price,promo_price,start_date,end_date,is_active").order("created_at", { ascending: false }).limit(20),
    ]);
    return {
      plans: plans.data ?? [],
      subscriptions: subs.data ?? [],
      trials: trials.data ?? [],
      invoices: invoices.data ?? [],
      payments: payments.data ?? [],
      promotions: promos.data ?? [],
    };
  } catch {
    return null;
  }
}
