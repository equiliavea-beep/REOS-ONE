import "server-only";
import { Agent, fetch as undiciFetch } from "undici";

/**
 * Client API SaSPay (SasPay) — serveur uniquement.
 * Doc : https://docs.saspay.me/api-reference
 * Auth : Authorization: Bearer sk_live_... / sk_test_...
 * Réponse standard : { success, data, code }
 */

const LIVE_BASE_URL = "https://api.saspay.me/api/v1";
const SANDBOX_BASE_URL = "https://sandbox-api.saspay.me/api/v1";

export interface SaspayCheckoutSession {
  id: string;
  slug?: string;
  checkout_url: string;
  amount: string;
  currency: string;
  description?: string;
  country?: string | null;
  customer_email?: string;
  customer_name?: string;
  return_url?: string;
  metadata?: Record<string, unknown>;
  status: "PENDING" | "PAID" | "FAILED" | "CANCELLED" | "EXPIRED" | string;
  expires_at?: string | null;
  transaction?: string | null;
  paid_at?: string | null;
  created_at?: string;
}

export interface SaspayCheckoutStatus {
  id: string;
  slug?: string;
  status: string;
  transaction_id?: string | null;
  transaction_status?: string | null;
  transaction_reference?: string | null;
}

export interface SaspayTransaction {
  id: string;
  reference: string;
  description?: string;
  status: string;
  requested_amount?: string;
  debited_amount?: string;
  net_amount?: string;
  currency: string;
  external_reference?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateSaspayCheckoutInput {
  amount: string;
  currency: string;
  description?: string;
  country?: string;
  customer_email: string;
  customer_name: string;
  customer_phone?: string;
  return_url?: string;
  metadata?: Record<string, unknown>;
  fee_charge_mode?: "ADD_ON" | "DEDUCTED";
}

export function isSaspayConfigured(): boolean {
  return Boolean(process.env.SAASPAY_SECRET_KEY);
}

// Le réseau vers l'API SaSPay peut être lent (jusqu'à ~15 s à la connexion
// depuis certains réseaux) : on porte le timeout de connexion undici à 30 s.
const saspayDispatcher = new Agent({
  connectTimeout: 30_000,
  headersTimeout: 30_000,
  bodyTimeout: 30_000,
});

function getConfig(): { key: string; baseUrl: string } {
  const key = process.env.SAASPAY_SECRET_KEY;
  if (!key) {
    throw new Error("SASPAY_NOT_CONFIGURED");
  }
  return {
    key,
    baseUrl: key.startsWith("sk_test") ? SANDBOX_BASE_URL : LIVE_BASE_URL,
  };
}

async function saspayRequest<T>(
  path: string,
  init: RequestInit = {},
  timeoutMs = 20000
): Promise<T> {
  const { key, baseUrl } = getConfig();
  let lastError: unknown = null;

  // 2 tentatives sur erreur réseau (latence/connexion instable), jamais sur erreur HTTP métier.
  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const headers: Record<string, string> = {
        Authorization: `Bearer ${key}`,
        Accept: "application/json",
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...((init.headers as Record<string, string> | undefined) ?? {}),
      };
      // On utilise le fetch undici embarqué avec son Agent (le fetch global de
      // Node + un Agent undici externe est incompatible entre versions).
      const response = await (undiciFetch as unknown as typeof fetch)(`${baseUrl}${path}`, {
        ...init,
        headers,
        signal: controller.signal,
        cache: "no-store",
        // Dispatcher undici avec timeouts étendus (option non standard).
        ...({ dispatcher: saspayDispatcher } as Record<string, unknown>),
      } as RequestInit);
      const text = await response.text();
      let parsed: unknown = null;
      try {
        parsed = text ? JSON.parse(text) : null;
      } catch {
        parsed = null;
      }
      if (!response.ok) {
        const errorObj = parsed as { message?: string; detail?: string; error?: string } | null;
        const detail =
          errorObj?.message ??
          errorObj?.detail ??
          errorObj?.error ??
          (text ? text.slice(0, 300) : `HTTP ${response.status}`);
        throw new Error(`SASPAY_${response.status}: ${detail}`);
      }
      if (parsed && typeof parsed === "object" && "data" in (parsed as Record<string, unknown>)) {
        return (parsed as { data: T }).data;
      }
      return parsed as T;
    } catch (error) {
      if (error instanceof Error && error.message.startsWith("SASPAY_")) {
        throw error;
      }
      lastError = error;
      if (attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    } finally {
      clearTimeout(timer);
    }
  }

  if (lastError instanceof Error && lastError.name === "AbortError") {
    throw new Error("SASPAY_TIMEOUT");
  }
  const message = lastError instanceof Error ? lastError.message : "unknown network error";
  throw new Error(`SASPAY_NETWORK: ${message}`);
}

/** Crée une session de checkout hébergée et retourne l'URL de paiement SaSPay. */
export function createSaspayCheckoutSession(
  input: CreateSaspayCheckoutInput
): Promise<SaspayCheckoutSession> {
  return saspayRequest<SaspayCheckoutSession>("/checkout-sessions/", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

/** Détail complet d'une session de checkout (montant, devise, statut, metadata). */
export function getSaspayCheckoutSession(sessionId: string): Promise<SaspayCheckoutSession> {
  return saspayRequest<SaspayCheckoutSession>(
    `/checkout-sessions/${encodeURIComponent(sessionId)}/`
  );
}

/** Statut synthétique d'une session (revérifié côté passerelle par SaSPay). */
export function getSaspayCheckoutStatus(sessionId: string): Promise<SaspayCheckoutStatus> {
  return saspayRequest<SaspayCheckoutStatus>(
    `/checkout-sessions/${encodeURIComponent(sessionId)}/status/`
  );
}

/** Détail d'une transaction (utilisé par le webhook pour rapprocher la commande). */
export function getSaspayTransaction(transactionId: string): Promise<SaspayTransaction> {
  return saspayRequest<SaspayTransaction>(
    `/transactions/${encodeURIComponent(transactionId)}/`
  );
}
