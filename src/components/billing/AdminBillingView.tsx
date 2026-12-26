"use client";

import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { getPlans, getActivePromotionForPlan, formatPrice, getEffectiveMonthlyPrice, getEffectiveAnnualTotal } from "@/lib/billing/engine";

type Overview = {
  plans: Array<Record<string, unknown>>;
  subscriptions: Array<Record<string, unknown>>;
  trials: Array<Record<string, unknown>>;
  invoices: Array<Record<string, unknown>>;
  payments: Array<Record<string, unknown>>;
  promotions: Array<Record<string, unknown>>;
} | null;

export function AdminBillingView({ overview }: { overview: Overview }) {
  const plans = getPlans();
  const promo = getActivePromotionForPlan("business_plus");

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="font-modernera text-2xl font-bold text-walnut-shell">Facturation & Abonnements</h1>
          <p className="text-obsidian/60 text-sm">Super Admin — gestion des offres, essais, abonnements, factures et promotions.</p>
        </div>

        <div className="grid gap-4">
          {plans.map((plan) => {
            const monthly = getEffectiveMonthlyPrice(plan);
            const annual = getEffectiveAnnualTotal(plan);
            const planPromo = getActivePromotionForPlan(plan.code);
            return (
              <Card key={plan.code} className="border-obsidian/10">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-walnut-shell">{plan.name} <span className="text-xs text-obsidian/50">({plan.code})</span></p>
                      <p className="text-sm text-obsidian/60 mt-1">{plan.description}</p>
                      <p className="text-xs text-obsidian/50 mt-2">
                        Limites: users {plan.limits.maxUsers ?? "∞"} · projets {plan.limits.maxProjects ?? "∞"} · stockage {plan.limits.maxStorageGb ?? "∞"} Go · IA {plan.limits.maxAiCredits ?? "∞"}
                      </p>
                    </div>
                    <div className="text-right text-sm">
                      <p className="font-medium text-walnut-shell">{monthly === null ? "Sur devis" : formatPrice(monthly) + " / mois"}</p>
                      {annual !== null && <p className="text-obsidian/60">Annuel: {formatPrice(annual)} (10 mois)</p>}
                      {planPromo && (
                        <p className="text-xs text-[#b75928] mt-1">Promo -{planPromo.discountPercent}% (ancien {formatPrice(planPromo.oldPrice)}) jusqu'au {planPromo.endDate.toISOString().slice(0,10)}</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Card className="border-obsidian/10">
            <CardContent className="p-6">
              <p className="font-semibold text-walnut-shell mb-2">Promotion active (Business Plus)</p>
              {promo ? (
                <p className="text-sm text-obsidian/70">
                  {promo.code} — {formatPrice(promo.promoPrice)} au lieu de {formatPrice(promo.oldPrice)} (-{promo.discountPercent}%), valide du {promo.startDate.toISOString().slice(0,10)} au {promo.endDate.toISOString().slice(0,10)}. Configurable par le Super Admin (dates, éligibilité) — non cumulable.
                </p>
              ) : (
                <p className="text-sm text-obsidian/60">Aucune promotion active.</p>
              )}
            </CardContent>
          </Card>

          <Card className="border-obsidian/10">
            <CardContent className="p-6">
              <p className="font-semibold text-walnut-shell mb-2">Données (Supabase)</p>
              {overview ? (
                <ul className="text-sm text-obsidian/70 space-y-1">
                  <li>Abonnements : {overview.subscriptions.length}</li>
                  <li>Essais : {overview.trials.length}</li>
                  <li>Factures : {overview.invoices.length}</li>
                  <li>Paiements : {overview.payments.length}</li>
                  <li>Promotions : {overview.promotions.length}</li>
                </ul>
              ) : (
                <p className="text-sm text-obsidian/60">Non connecté (configurer .env.local puis appliquer les migrations). Affichage basé sur le catalogue.</p>
              )}
            </CardContent>
          </Card>
        </div>

        {overview && (
          <div className="grid gap-4">
            <DataTable title="Abonnements" rows={overview.subscriptions} cols={["id", "status", "billing_cycle", "current_period_end", "next_billing_date"]} />
            <DataTable title="Essais" rows={overview.trials} cols={["id", "status", "started_at", "ends_at"]} />
            <DataTable title="Factures" rows={overview.invoices} cols={["number", "status", "amount", "currency_code", "issue_date"]} />
            <DataTable title="Paiements" rows={overview.payments} cols={["id", "status", "amount", "currency_code", "provider", "paid_at"]} />
            <DataTable title="Promotions" rows={overview.promotions} cols={["code", "discount_percent", "promo_price", "old_price", "start_date", "end_date", "is_active"]} />
          </div>
        )}

        <Card className="border-obsidian/10">
          <CardContent className="p-6">
            <p className="font-semibold text-walnut-shell mb-3">Tables du module (Supabase)</p>
            <ul className="text-sm text-obsidian/70 grid grid-cols-2 md:grid-cols-3 gap-1">
              {[
                "billing_plans","billing_plan_features","billing_plan_limits","billing_subscriptions","billing_subscription_items",
                "billing_trials","billing_trial_events","billing_promotions","billing_coupons","billing_invoices","billing_payments",
                "billing_transactions","billing_usage_records","billing_storage_usage","billing_ai_usage","billing_additional_services",
                "billing_customers","billing_events","billing_currencies","billing_tax_rules","billing_subscription_history",
              ].map((t) => <li key={t} className="font-mono text-xs">{t}</li>)}
            </ul>
            <p className="text-xs text-obsidian/50 mt-4">Source de vérité schéma : <code>supabase/migrations/002_billing.sql</code>. RLS activée ; écriture admin/super_admin.</p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

function DataTable({ title, rows, cols }: { title: string; rows: Array<Record<string, unknown>>; cols: string[] }) {
  return (
    <Card className="border-obsidian/10">
      <CardContent className="p-6">
        <p className="font-semibold text-walnut-shell mb-3">{title} <span className="text-xs text-obsidian/50">({rows.length})</span></p>
        {rows.length === 0 ? (
          <p className="text-sm text-obsidian/60">Aucune donnée.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-obsidian/10">
                  {cols.map((c) => <th key={c} className="text-left py-2 px-2 font-medium text-obsidian/70">{c}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={String(r.id ?? i)} className="border-b border-obsidian/5">
                    {cols.map((c) => <td key={c} className="py-2 px-2 text-obsidian/70">{formatCell(r[c])}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function formatCell(v: unknown): string {
  if (v === null || v === undefined) return "—";
  if (typeof v === "boolean") return v ? "oui" : "non";
  if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}T/.test(v)) return new Date(v).toLocaleString();
  return String(v);
}
