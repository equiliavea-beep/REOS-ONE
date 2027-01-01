/**
 * Moteur de tarification REOS ONE.
 * - Lit les offres depuis le catalogue (source: supabase/migrations/002_billing.sql).
 * - Applique les promotions configurées (Business Plus: -50 %, ancien prix 249,50 € barré).
 * - Calcule les tarifs mensuels/annuels (annuel = 10 mensualités, soit 2 mois offerts).
 * - Gère l'essai gratuit de 72 heures.
 * - Vérifie les quotas (utilisateurs, projets, stockage, crédits IA).
 */

import { PLANS, PLAN_BY_CODE, Plan } from "./catalog";

export interface Promotion {
  code: string;
  planCode: string;
  oldPrice: number;
  promoPrice: number;
  discountPercent: number;
  startDate: Date;
  endDate: Date;
}

/** Promotion commerciale Business Plus (124,75 € au lieu de 249,50 €, soit -50 %). */
export const PROMOTIONS: Promotion[] = [
  {
    code: "BUSINESS_PLUS_PROMO",
    planCode: "business_plus",
    oldPrice: 249.5,
    promoPrice: 124.75,
    discountPercent: 50,
    startDate: new Date("2026-01-01T00:00:00Z"),
    endDate: new Date("2027-12-31T23:59:59Z"),
  },
];

export const TRIAL_DURATION_HOURS = 72;

export function getPlan(code: string): Plan | undefined {
  return PLAN_BY_CODE[code];
}

export function getPlans(): Plan[] {
  return PLANS;
}

export function isTrial(plan: Plan): boolean {
  return plan.billingCycle === "trial";
}

export function isEnterprise(plan: Plan): boolean {
  return plan.billingCycle === "custom";
}

/** La promotion est active si la date courante est dans [startDate, endDate]. */
export function isPromotionActive(promotion: Promotion, date: Date = new Date()): boolean {
  return date >= promotion.startDate && date <= promotion.endDate;
}

/** Retourne la promotion active pour un plan, ou null. */
export function getActivePromotionForPlan(planCode: string, date: Date = new Date()): Promotion | null {
  return PROMOTIONS.find(
    (p) => p.planCode === planCode && isPromotionActive(p, date)
  ) ?? null;
}

/**
 * Prix mensuel effectif d'une offre.
 * - trial: 0 €
 * - business_plus avec promo active: 124,75 € (au lieu de 249,50 €)
 * - sinon: prix de référence
 */
export function getEffectiveMonthlyPrice(plan: Plan, date: Date = new Date()): number | null {
  if (isTrial(plan) || isEnterprise(plan)) {
    return isTrial(plan) ? 0 : null;
  }
  const promo = getActivePromotionForPlan(plan.code, date);
  if (promo) return promo.promoPrice;
  return plan.priceMonthly;
}

/**
 * Montant total annuel (10 mensualités, 2 mois offerts).
 * null pour trial et enterprise.
 */
export function getEffectiveAnnualTotal(plan: Plan, date: Date = new Date()): number | null {
  const monthly = getEffectiveMonthlyPrice(plan, date);
  if (monthly === null) return null;
  return round2(monthly * 10);
}

/** Montant mensuel équivalent de l'offre annuelle (total / 10). */
export function getAnnualEquivalentMonthly(plan: Plan, date: Date = new Date()): number | null {
  const total = getEffectiveAnnualTotal(plan, date);
  if (total === null) return null;
  return round2(total / 10);
}

/** Économie annuelle = 12 x mensuel équivalent - total annuel (2 mois offerts). */
export function getAnnualSavings(plan: Plan, date: Date = new Date()): number | null {
  const equivalent = getAnnualEquivalentMonthly(plan, date);
  const total = getEffectiveAnnualTotal(plan, date);
  if (equivalent === null || total === null) return null;
  return round2(12 * equivalent - total);
}

export function getOldPriceMonthly(plan: Plan): number | null {
  return plan.oldPriceMonthly;
}

/** Date d'expiration exacte d'un essai à partir de la date de début. */
export function getTrialEndsAt(startedAt: Date): Date {
  return new Date(startedAt.getTime() + TRIAL_DURATION_HOURS * 60 * 60 * 1000);
}

/** Formate un prix en "124,75 €". */
export function formatPrice(value: number | null, currency = "EUR"): string | null {
  if (value === null || value === undefined) return null;
  return `${value.toFixed(2).replace(".", ",")} €`;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

// ---------------------------------------------------------------------------
// Quotas
// ---------------------------------------------------------------------------

export interface UsageSnapshot {
  users: number;
  projects: number;
  storageGb: number;
  aiCredits: number;
}

/** Vérifie qu'un quota peut être dépassé par usage supplémentaire. */
export function canUseLimit(
  plan: Plan,
  metric: keyof Plan["limits"],
  used: number
): boolean {
  const limit = plan.limits[metric];
  if (limit === null) return true; // illimité
  return used < limit;
}

export function remainingQuota(
  plan: Plan,
  metric: keyof Plan["limits"],
  used: number
): number | null {
  const limit = plan.limits[metric];
  if (limit === null) return null;
  return Math.max(0, limit - used);
}
