import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

/**
 * Cron: expire les essais dépassés (72 h).
 * Sécuriser via CRON_SECRET (header Authorization: Bearer <secret>) ou Vercel Cron.
 * Idempotent.
 */
export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization");
  if (cronSecret && auth !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    return NextResponse.json({ ok: false, error: "server_not_configured" }, { status: 501 });
  }

  const supabase = createClient(url, serviceKey);
  const now = new Date().toISOString();

  // Find active trials that have ended
  const { data: expiredTrials, error } = await supabase
    .from("billing_trials")
    .select("id,customer_id,organization_id")
    .eq("status", "active")
    .lt("ends_at", now);

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  let processed = 0;
  for (const t of expiredTrials ?? []) {
    const trial = t as { id: string; customer_id: string; organization_id: string | null };
    await supabase.from("billing_trials").update({ status: "expired" }).eq("id", trial.id);
    await supabase.from("billing_trial_events").insert({ trial_id: trial.id, event: "trial_expired", payload: { expired_at: now } });

    // Suspend trialing subscriptions linked to this trial (no paid subscription)
    await supabase
      .from("billing_subscriptions")
      .update({ status: "expired" })
      .eq("trial_id", trial.id)
      .eq("status", "trialing");

    // Notify user via notifications table (if it exists in main schema)
    // Best-effort: insert into notifications (main schema) if present
    try {
      const { data: customer } = await supabase.from("billing_customers").select("email").eq("id", trial.customer_id).maybeSingle();
      const email = (customer as { email?: string } | null)?.email;
      if (email) {
        const { data: profile } = await supabase.from("profiles").select("id").eq("email", email).maybeSingle();
        const profileId = (profile as { id?: string } | null)?.id;
        if (profileId) {
          await supabase.from("notifications").insert({
            user_id: profileId,
            organization_id: trial.organization_id,
            type: "warning",
            title: "Essai terminé",
            message: "Votre essai gratuit de 72 h est terminé. Choisissez une formule pour continuer à créer et modifier vos données.",
            action_url: "/dashboard/my-subscription",
          });
        }
      }
    } catch {
      // notifications insert is best-effort
    }

    processed++;
  }

  return NextResponse.json({ ok: true, processed, at: now });
}
