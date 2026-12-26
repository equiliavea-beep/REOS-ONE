/**
 * Lifecycle abonnement/essai (logique métier, sans dépendance UI).
 * Les écritures réelles se font via Supabase (server actions / routes API).
 * Ce module définit les règles : essai 72h, expiration -> blocage création/modif,
 * upgrade proratisé, downgrade à prochaine échéance, statuts.
 */

import { getPlan } from "./catalog";
import { getTrialEndsAt, getEffectiveMonthlyPrice, getEffectiveAnnualTotal } from "./engine";

export type SubscriptionStatus =
  | "active"
  | "trialing"
  | "canceled"
  | "past_due"
  | "suspended"
  | "expired";

export type TrialStatus = "active" | "expired" | "converted" | "canceled";

export interface TrialRecord {
  id: string;
  customerId: string;
  organizationId?: string | null;
  status: TrialStatus;
  startedAt: string; // ISO
  endsAt: string; // ISO
  planCode: string;
}

export interface SubscriptionRecord {
  id: string;
  customerId: string;
  organizationId?: string | null;
  planCode: string;
  status: SubscriptionStatus;
  billingCycle: "monthly" | "annual";
  currentPeriodStart: string;
  currentPeriodEnd: string | null;
  nextBillingDate: string | null;
  trialId?: string | null;
}

/** Crée un enregistrement d'essai (72 h) — à persister dans billing_trials. */
export function createTrial(input: {
  id: string;
  customerId: string;
  organizationId?: string | null;
  startedAt?: Date;
}): TrialRecord {
  const startedAt = input.startedAt ?? new Date();
  const endsAt = getTrialEndsAt(startedAt);
  return {
    id: input.id,
    customerId: input.customerId,
    organizationId: input.organizationId ?? null,
    status: "active",
    startedAt: startedAt.toISOString(),
    endsAt: endsAt.toISOString(),
    planCode: "trial",
  };
}

export function isTrialExpired(trial: TrialRecord, now: Date = new Date()): boolean {
  return trial.status === "expired" || new Date(trial.endsAt).getTime() <= now.getTime();
}

export function isTrialActive(trial: TrialRecord, now: Date = new Date()): boolean {
  return trial.status === "active" && !isTrialExpired(trial, now);
}

/** À l'expiration: bloquer la création/modification, conserver la lecture des données. */
export function canWrite(trial: TrialRecord | null, subscription: SubscriptionRecord | null, now: Date = new Date()): boolean {
  if (subscription) {
    return subscription.status === "active" || subscription.status === "trialing";
  }
  if (trial) return isTrialActive(trial, now);
  return false; // pas d'abonnement ni d'essai actif
}

export function canRead(_trial: TrialRecord | null, _subscription: SubscriptionRecord | null): boolean {
  // Les données restent consultables après expiration (CAH).
  return true;
}

/** Jours/heures restants (pour le compteur). */
export function remainingTrialMs(trial: TrialRecord, now: Date = new Date()): number {
  return Math.max(0, new Date(trial.endsAt).getTime() - now.getTime());
}

export function remainingTrialHours(trial: TrialRecord, now: Date = new Date()): number {
  return remainingTrialMs(trial, now) / (1000 * 60 * 60);
}

/** Montant dû pour un upgrade immédiat (proratisation simple au prorata du temps restant). */
export function proratedUpgradeAmount(input: {
  fromPlanCode: string;
  toPlanCode: string;
  cycle: "monthly" | "annual";
  periodStart: Date;
  periodEnd: Date;
  now?: Date;
}): number {
  const to = getPlan(input.toPlanCode);
  const from = getPlan(input.fromPlanCode);
  if (!to || !from) return 0;
  const now = input.now ?? new Date();
  const totalMs = Math.max(1, input.periodEnd.getTime() - input.periodStart.getTime());
  const remainingMs = Math.max(0, input.periodEnd.getTime() - now.getTime());
  const ratio = remainingMs / totalMs;

  const toPrice = input.cycle === "annual" ? (getEffectiveAnnualTotal(to, now) ?? 0) : (getEffectiveMonthlyPrice(to, now) ?? 0);
  const fromPrice = input.cycle === "annual" ? (getEffectiveAnnualTotal(from, now) ?? 0) : (getEffectiveMonthlyPrice(from, now) ?? 0);
  const diff = Math.max(0, toPrice - fromPrice);
  return Math.round(diff * ratio * 100) / 100;
}

/** Le downgrade est planifié à la prochaine échéance (pas d'effet immédiat). */
export function scheduleDowngrade(input: {
  subscription: SubscriptionRecord;
  toPlanCode: string;
}): { effectiveAt: string | null; toPlanCode: string } {
  return {
    effectiveAt: input.subscription.nextBillingDate ?? input.subscription.currentPeriodEnd,
    toPlanCode: input.toPlanCode,
  };
}
