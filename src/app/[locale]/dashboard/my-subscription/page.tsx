"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CreditCard,
  Shield,
  ArrowRight,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Receipt,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocale } from "next-intl";

interface BillingStatus {
  authenticated: boolean;
  canWrite: boolean;
  trial: { status: string; endsAt: string; hoursLeft: number | null } | null;
  subscription: { status: string } | null;
}

export default function MySubscriptionPage() {
  const locale = useLocale();
  const [status, setStatus] = useState<BillingStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/billing/status")
      .then((response) => response.json())
      .then((data: BillingStatus) => {
        if (active) setStatus(data);
      })
      .catch(() => {
        if (active) setStatus(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const trialEnds = status?.trial?.endsAt ? new Date(status.trial.endsAt) : null;
  const trialActive = status?.trial?.status === "active" || status?.trial?.status === "trialing";
  const subscribed = Boolean(status?.subscription && ["active", "trialing"].includes(status.subscription.status));

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Mon abonnement</h1>
            <p className="mt-1 text-sm text-slate-500">
              Consultez votre période d’essai, votre abonnement et la facturation.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" asChild className="border-slate-300 text-slate-700">
              <Link href={`/${locale}/dashboard/admin-billing`}>
                <Receipt className="h-4 w-4" aria-hidden="true" />
                Facturation
              </Link>
            </Button>
            <Button asChild className="bg-[#002934] text-white hover:bg-[#063845]">
              <Link href={`/${locale}/pricing`}>
                Voir les offres
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>

        {loading ? (
          <Card className="border-slate-200">
            <CardContent className="flex items-center gap-3 p-8 text-sm text-slate-500">
              <Clock className="h-5 w-5 animate-pulse" aria-hidden="true" />
              Chargement de votre abonnement…
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Card className="border-slate-200">
                <CardContent className="p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                      <Shield className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Compte</p>
                      <p className="mt-0.5 text-base font-semibold text-slate-900">
                        {status?.authenticated ? "Connecté" : "Invité"}
                      </p>
                    </div>
                  </div>
                  {!status?.authenticated && (
                    <Button asChild variant="outline" size="sm" className="mt-4 w-full border-slate-300">
                      <Link href={`/${locale}/auth/login`}>Se connecter</Link>
                    </Button>
                  )}
                </CardContent>
              </Card>

              <Card className="border-slate-200">
                <CardContent className="p-5">
                  <div className="flex items-center gap-3">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${trialActive ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-500"}`}>
                      <Clock className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Essai 72 h</p>
                      <p className="mt-0.5 truncate text-base font-semibold text-slate-900">
                        {trialActive && status?.trial?.hoursLeft != null
                          ? `${Math.max(0, status.trial.hoursLeft).toFixed(1)} h restantes`
                          : status?.trial
                            ? "Essai terminé"
                            : "Aucun essai en cours"}
                      </p>
                    </div>
                  </div>
                  {trialEnds && (
                    <p className="mt-3 text-xs text-slate-500">
                      Échéance : {trialEnds.toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" })}
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card className="border-slate-200">
                <CardContent className="p-5">
                  <div className="flex items-center gap-3">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${subscribed ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                      <CreditCard className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Abonnement</p>
                      <p className="mt-0.5 truncate text-base font-semibold text-slate-900">
                        {subscribed
                          ? `Actif (${status?.subscription?.status})`
                          : status?.subscription
                            ? `Statut : ${status.subscription.status}`
                            : "Aucun abonnement"}
                      </p>
                    </div>
                  </div>
                  {!subscribed && (
                    <Button asChild size="sm" className="mt-4 w-full bg-[#b75928] text-white hover:bg-[#9c4a20]">
                      <Link href={`/${locale}/pricing`}>Choisir une formule</Link>
                    </Button>
                  )}
                </CardContent>
              </Card>
            </div>

            <Card className="border-slate-200">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-slate-900">Accès à l’écriture</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  {status?.canWrite ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-600" aria-hidden="true" />
                  )}
                  <div className="text-sm">
                    <p className="font-medium text-slate-900">
                      {status?.canWrite
                        ? "Création et modification autorisées."
                        : "L’écriture est suspendue sur cette organisation."}
                    </p>
                    <p className="mt-1 text-slate-500">
                      {status?.canWrite
                        ? "Vous pouvez créer et modifier des enregistrements dans tous les modules disponibles."
                        : "Votre essai est terminé ou votre paiement a échoué. Choisissez une formule pour réactiver la création et la modification ; vos données restent consultables."}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <Button asChild className="bg-[#002934] text-white hover:bg-[#063845]">
                    <Link href={`/${locale}/pricing`}>
                      Comparer les formules
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="border-slate-300 text-slate-700">
                    <Link href={`/${locale}/dashboard/admin-billing`}>Ouvrir l’espace facturation</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
