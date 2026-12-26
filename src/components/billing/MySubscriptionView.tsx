"use client";

import React, { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { useLocale } from "next-intl";
import { getPlans, formatPrice, getEffectiveMonthlyPrice, getEffectiveAnnualTotal } from "@/lib/billing/engine";
import { startTrialAction, cancelSubscriptionAction } from "@/lib/billing/actions";

type Props = {
  data: {
    subscription: Record<string, unknown> | null;
    trial: Record<string, unknown> | null;
  } | null;
};

export function MySubscriptionView({ data }: Props) {
  const locale = useLocale();
  const plans = getPlans();
  const [msg, setMsg] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const sub = data?.subscription as { id?: string; status?: string; billing_plans?: { name?: string; code?: string } | null; current_period_end?: string | null; billing_cycle?: string } | null;
  const trial = data?.trial as { status?: string; ends_at?: string; started_at?: string } | null;

  const trialEndsAt = trial?.ends_at ? new Date(trial.ends_at) : null;
  const trialActive = trial?.status === "active" && trialEndsAt ? trialEndsAt.getTime() > Date.now() : false;
  const hoursLeft = trialEndsAt ? Math.max(0, (trialEndsAt.getTime() - Date.now()) / 3600000) : null;

  async function onStartTrial() {
    setLoading(true);
    const res = await startTrialAction();
    setLoading(false);
    setMsg(res.ok ? "Essai activé (72 h)." : (res.error === "not_authenticated" ? "Connectez-vous pour démarrer l'essai." : res.error));
    if (res.ok) window.location.reload();
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="font-modernera text-2xl font-bold text-walnut-shell">Mon abonnement</h1>
          <p className="text-obsidian/60 text-sm">Gérez votre formule, votre essai, vos factures et votre utilisation.</p>
        </div>

        <Card className="border-obsidian/10">
          <CardContent className="p-6 space-y-2">
            <p className="font-semibold text-walnut-shell">Statut actuel</p>
            {sub ? (
              <>
                <p className="text-sm text-obsidian/70">Formule : <span className="font-medium">{sub.billing_plans?.name ?? sub.billing_plans?.code ?? "—"}</span> ({sub.status})</p>
                <p className="text-sm text-obsidian/70">Cycle : {sub.billing_cycle ?? "—"} {sub.current_period_end ? `· fin de période : ${new Date(sub.current_period_end).toLocaleString()}` : ""}</p>
              </>
            ) : (
              <p className="text-sm text-obsidian/70">Aucun abonnement actif détecté (ou non connecté à Supabase).</p>
            )}

            {trial && (
              <p className="text-sm text-obsidian/70">
                Essai : <span className="font-medium">{trial.status}</span>
                {trialEndsAt ? ` · se termine le ${trialEndsAt.toLocaleString()}${hoursLeft !== null ? ` (${hoursLeft.toFixed(1)} h restantes)` : ""}` : ""}
              </p>
            )}

            {!trialActive && (!sub || sub.status === "canceled" || sub.status === "expired") && (
              <div className="pt-2">
                <button onClick={onStartTrial} disabled={loading} className="px-4 py-2 rounded-full bg-[#1c1c1c] text-white text-sm disabled:opacity-60">
                  {loading ? "Activation..." : "Démarrer mon essai gratuit (72 h)"}
                </button>
              </div>
            )}

            {trial && !trialActive && trial.status === "active" && (
              <p className="text-sm text-[#b75928]">Essai expiré : la création/modification est bloquée. Vos données restent consultables. Choisissez une formule pour continuer.</p>
            )}

            {msg && <p className="text-sm text-obsidian/70">{msg}</p>}
            <div className="flex gap-4 items-center mt-2">
              <Link href={`/${locale}/pricing`} className="text-sm underline">Voir les offres / changer de formule</Link>
              {sub?.id && (sub.status === "active" || sub.status === "trialing" || sub.status === "past_due") && (
                <button
                  onClick={async () => { if (!confirm("Confirmer la r?siliation ?")) return; const r = await cancelSubscriptionAction(sub.id as string); setMsg(r.ok ? "Abonnement r?sili?." : r.error); if (r.ok) window.location.reload(); }}
                  className="text-sm text-red-700 underline"
                >
                  R?silier
                </button>
              )}
            </div>
          </CardContent>
        </Card>

        <div>
          <h2 className="font-semibold text-walnut-shell mb-3">Offres disponibles</h2>
          <div className="grid gap-3">
            {plans.map((plan) => (
              <Card key={plan.code} className="border-obsidian/10">
                <CardContent className="p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium text-walnut-shell">{plan.name}</p>
                    <p className="text-xs text-obsidian/60">{plan.description}</p>
                  </div>
                  <div className="text-sm text-right">
                    <p>{getEffectiveMonthlyPrice(plan) === null ? (plan.code === "enterprise" ? "Sur devis" : "0 €") : formatPrice(getEffectiveMonthlyPrice(plan)) + " / mois"}</p>
                    {getEffectiveAnnualTotal(plan) !== null && <p className="text-xs text-obsidian/50">{formatPrice(getEffectiveAnnualTotal(plan))} / an</p>}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <Card className="border-obsidian/10">
          <CardContent className="p-6">
            <p className="font-semibold text-walnut-shell mb-2">Factures & paiements</p>
            <p className="text-sm text-obsidian/60">Aucune facture affichée (connecter à <code>billing_invoices</code> / <code>billing_payments</code>). L’historique et les reçus apparaîtront ici.</p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
