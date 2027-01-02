"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";

type ConfirmStatus = "paid" | "pending" | "processing" | "failed" | "cancelled" | "expired" | "not_found";

interface ConfirmResponse {
  status?: ConfirmStatus;
  subscriptionId?: string | null;
  ref?: string;
  error?: string;
}

const MAX_ATTEMPTS = 20;
const POLL_INTERVAL_MS = 4000;

export default function SubscribeSuccessPage() {
  const locale = useLocale();
  const sp = useSearchParams();
  const ref = sp.get("ref") ?? "";
  const plan = sp.get("plan") ?? "individual";
  const cycle = sp.get("cycle") === "annual" ? "annual" : "monthly";

  const [status, setStatus] = useState<"loading" | ConfirmStatus | "error">("loading");
  const [message, setMessage] = useState<string>("");
  const attempts = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mounted = useRef(true);

  const check = useCallback(async () => {
    if (!ref) {
      setStatus("not_found");
      setMessage("Référence de commande manquante.");
      return;
    }
    attempts.current += 1;
    try {
      const response = await fetch("/api/billing/checkout/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ref }),
      });
      const data = (await response.json().catch(() => ({}))) as ConfirmResponse;
      if (!mounted.current) return;

      if (response.status === 401) {
        setStatus("error");
        setMessage("Veuillez vous connecter pour finaliser la confirmation de votre paiement.");
        return;
      }

      if (data.status === "paid") {
        setStatus("paid");
        setMessage("Paiement confirmé. Votre abonnement REOS ONE est actif.");
        setTimeout(() => {
          if (mounted.current) {
            window.location.assign(`/${locale}/dashboard/my-subscription`);
          }
        }, 2500);
        return;
      }

      if (data.status === "pending" || data.status === "processing") {
        setStatus(data.status);
        setMessage("Paiement en cours de confirmation auprès de SaSPay. Ne fermez pas cette page.");
        if (attempts.current < MAX_ATTEMPTS) {
          timer.current = setTimeout(() => { void check(); }, POLL_INTERVAL_MS);
        } else {
          setMessage("La confirmation prend plus de temps que prévu. Votre abonnement sera activé automatiquement dès réception du paiement. Vous pouvez aussi vérifier dans « Mon abonnement ».");
        }
        return;
      }

      if (data.status === "failed" || data.status === "cancelled" || data.status === "expired") {
        setStatus(data.status);
        setMessage(
          data.status === "cancelled"
            ? "Le paiement a été annulé. Aucun montant ne vous a été débité."
            : data.status === "expired"
              ? "La session de paiement a expiré. Aucun montant ne vous a été débité."
              : "Le paiement a échoué. Aucun abonnement n'a été activé."
        );
        return;
      }

      if (data.status === "not_found") {
        setStatus("not_found");
        setMessage("Commande introuvable ou non associée à ce compte.");
        return;
      }

      // Erreur fournisseur / serveur : on retente tant que possible.
      if (attempts.current < MAX_ATTEMPTS) {
        setStatus("pending");
        setMessage("Vérification du paiement en cours...");
        timer.current = setTimeout(() => { void check(); }, POLL_INTERVAL_MS);
      } else {
        setStatus("error");
        setMessage("Impossible de vérifier le paiement pour le moment. Réessayez dans quelques instants depuis « Mon abonnement ».");
      }
    } catch {
      if (!mounted.current) return;
      if (attempts.current < MAX_ATTEMPTS) {
        setStatus("pending");
        setMessage("Connexion au service de paiement...");
        timer.current = setTimeout(() => { void check(); }, POLL_INTERVAL_MS);
      } else {
        setStatus("error");
        setMessage("Connexion impossible. Réessayez dans quelques instants.");
      }
    }
  }, [locale, ref]);

  useEffect(() => {
    mounted.current = true;
    void check();
    return () => {
      mounted.current = false;
      if (timer.current) clearTimeout(timer.current);
    };
  }, [check]);

  const isWaiting = status === "loading" || status === "pending" || status === "processing";
  const isFailed = status === "failed" || status === "cancelled" || status === "expired";

  return (
    <div className="min-h-screen bg-white text-black px-6 py-24">
      <div className="max-w-xl mx-auto border border-[#e5e4e4] rounded-lg p-8 text-center">
        {isWaiting && (
          <div className="mx-auto mb-6 h-10 w-10 animate-spin rounded-full border-2 border-[#1c1c1c] border-t-transparent" aria-hidden="true" />
        )}
        {status === "paid" && (
          <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-700 text-2xl" aria-hidden="true">✓</div>
        )}
        {isFailed && (
          <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-700 text-2xl" aria-hidden="true">!</div>
        )}

        <h1 className="text-2xl font-medium">
          {status === "paid"
            ? "Abonnement activé"
            : isWaiting
              ? "Confirmation du paiement"
              : isFailed
                ? "Paiement non finalisé"
                : "Confirmation de l'abonnement"}
        </h1>

        {message && (
          <p className={`mt-4 text-sm ${isFailed || status === "not_found" || status === "error" ? "text-red-600" : status === "paid" ? "text-green-700" : "text-[#666666]"}`}>
            {message}
          </p>
        )}

        {status === "paid" && (
          <p className="mt-3 text-xs text-[#8d8d8d]">Redirection vers « Mon abonnement »...</p>
        )}

        <div className="mt-8 flex flex-col items-center gap-3">
          {status === "paid" && (
            <Link
              href={`/${locale}/dashboard/my-subscription`}
              className="px-6 py-3 rounded-full bg-[#1c1c1c] text-white text-sm font-medium hover:bg-[#262626]"
            >
              Ouvrir mon abonnement
            </Link>
          )}
          {(isFailed || status === "not_found" || status === "error") && (
            <>
              <Link
                href={`/${locale}/subscribe?plan=${encodeURIComponent(plan)}&cycle=${cycle}`}
                className="px-6 py-3 rounded-full bg-[#1c1c1c] text-white text-sm font-medium hover:bg-[#262626]"
              >
                Réessayer le paiement
              </Link>
              <Link href={`/${locale}/pricing`} className="text-sm text-[#666666] underline">
                Retour aux tarifs
              </Link>
            </>
          )}
          {isWaiting && (
            <Link href={`/${locale}/dashboard/my-subscription`} className="text-sm text-[#666666] underline">
              Voir mon abonnement
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
