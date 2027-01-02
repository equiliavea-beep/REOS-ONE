"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import { getPlan } from "@/lib/billing/catalog";
import { getEffectiveMonthlyPrice, getEffectiveAnnualTotal, formatPrice, getOldPriceMonthly, getActivePromotionForPlan } from "@/lib/billing/engine";
import { startTrialAction } from "@/lib/billing/actions";

export default function SubscribePage() {
  const locale = useLocale();
  const sp = useSearchParams();
  const planCode = sp.get("plan") ?? "individual";
  const cycle = (sp.get("cycle") === "annual" ? "annual" : "monthly") as "monthly" | "annual";
  const plan = getPlan(planCode);
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [msg, setMsg] = useState<string>("");

  if (!plan) {
    return <div className="min-h-screen flex items-center justify-center p-8"><p>Offre inconnue. <Link className="underline" href={`/${locale}/pricing`}>Retour aux tarifs</Link></p></div>;
  }

  const monthly = getEffectiveMonthlyPrice(plan);
  const annual = getEffectiveAnnualTotal(plan);
  const promo = getActivePromotionForPlan(plan.code);
  const old = getOldPriceMonthly(plan);
  const price = cycle === "annual" ? annual : monthly;
  const isCustom = plan.billingCycle === "custom";
  const isTrialPlan = planCode === "trial";

  async function onConfirm() {
    setStatus("loading");
    setMsg("");
    if (isTrialPlan) {
      const res = await startTrialAction();
      if (res.ok) {
        setStatus("ok");
        setMsg("Essai activé (72 h). Redirection...");
        setTimeout(() => { window.location.href = `/${locale}/dashboard/my-subscription`; }, 1200);
      } else {
        setStatus("error");
        setMsg(res.error === "not_authenticated" ? "Veuillez vous connecter pour continuer." : res.error);
      }
      return;
    }

    try {
      const response = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planCode, cycle, locale }),
      });
      const res = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        checkoutUrl?: string;
        error?: string;
      };
      if (response.ok && res.ok && res.checkoutUrl) {
        setStatus("ok");
        setMsg("Redirection vers la page de paiement sécurisée SaSPay...");
        window.location.assign(res.checkoutUrl);
      } else {
        setStatus("error");
        if (res.error === "not_authenticated") {
          setMsg("Veuillez vous connecter pour continuer.");
        } else if (res.error === "payment_not_configured" || res.error === "payment_provider_unavailable") {
          setMsg("Le paiement SaSPay est momentanément indisponible. Veuillez réessayer dans quelques instants.");
        } else {
          setMsg(res.error ?? "Impossible de préparer le paiement. Veuillez réessayer.");
        }
      }
    } catch {
      setStatus("error");
      setMsg("Connexion au service de paiement impossible. Veuillez réessayer.");
    }
  }

  return (
    <div className="min-h-screen bg-white text-black px-6 py-24">
      <div className="max-w-xl mx-auto border border-[#e5e4e4] rounded-lg p-8">
        <Link href={`/${locale}/pricing`} className="text-sm text-[#666666] hover:underline">← Retour aux tarifs</Link>
        <h1 className="text-3xl font-medium mt-6">Confirmer la formule</h1>
        <p className="text-[#666666] mt-2">{plan.name} — {plan.description}</p>

        <div className="mt-8 space-y-2 text-sm">
          <div className="flex justify-between"><span>Formule</span><span className="font-medium">{plan.name}</span></div>
          <div className="flex justify-between"><span>Cycle</span><span>{cycle === "annual" ? "Annuel (10 mois, 2 mois offerts)" : "Mensuel"}</span></div>
          <div className="flex justify-between"><span>Prix</span><span className="font-medium">{price === null ? "Sur devis" : formatPrice(price)}{price !== null ? (cycle === "annual" ? " / an" : " / mois") : ""}</span></div>
          {promo && old && (
            <div className="flex justify-between text-[#b75928]"><span>Promotion</span><span>-{promo.discountPercent}% (ancien {formatPrice(old)})</span></div>
          )}
        </div>

        {!isCustom && (
          <p className="text-xs text-[#8d8d8d] mt-6">
            Paiement sécurisé par <strong>SaSPay</strong> (page de paiement hébergée, mobile money ou carte).
            Aucun numéro de carte n&apos;est stocké par REOS ONE. Après paiement, vous êtes redirigé vers REOS ONE et votre abonnement est activé automatiquement.
          </p>
        )}

        {msg && <p className={`text-sm mt-4 ${status === "error" ? "text-red-600" : "text-green-700"}`}>{msg}</p>}

        <div className="mt-8 flex gap-3">
          {isCustom ? (
            <Link
              href={`/${locale}/contact`}
              className="px-6 py-3 rounded-full bg-[#1c1c1c] text-white text-sm font-medium hover:bg-[#262626]"
            >
              Demander un devis
            </Link>
          ) : (
            <button
              onClick={onConfirm}
              disabled={status === "loading" || status === "ok"}
              className="px-6 py-3 rounded-full bg-[#1c1c1c] text-white text-sm font-medium hover:bg-[#262626] disabled:opacity-60"
            >
              {status === "loading"
                ? "Préparation du paiement..."
                : isTrialPlan
                  ? "Démarrer l'essai (72 h)"
                  : `Payer avec SaSPay${price !== null ? ` — ${formatPrice(price)}` : ""}`}
            </button>
          )}
          {!isCustom && !isTrialPlan && (
            <span className="self-center text-xs text-[#8d8d8d]">Activation automatique après paiement</span>
          )}
        </div>

        {status === "error" && msg.includes("connecter") && (
          <Link href={`/${locale}/auth/login?callbackUrl=${encodeURIComponent(`/${locale}/subscribe?plan=${planCode}&cycle=${cycle}`)}`} className="inline-block mt-4 text-sm underline">Se connecter</Link>
        )}
      </div>
    </div>
  );
}
