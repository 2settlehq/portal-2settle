import "server-only";
import { cache } from "react";
import { EngineError, engine } from "./client";
import type { ApiKey, Balance, Corridor, Delivery, KybCase, Me, PaymentSession, Settlement } from "./types";

// Each read is deduplicated per request with React cache(), so the sidebar
// and a page can both ask for the tenant without a second round trip.
// Nothing is cached across requests: this is a tenant's own money data.

export const getMe = cache(() => engine<Me>("/portal/me"));

export const listSessions = cache(() => engine<PaymentSession[]>("/portal/sessions"));

export const getSession = cache((id: string) => engine<PaymentSession>(`/portal/sessions/${encodeURIComponent(id)}`));

export const listSettlements = cache(() => engine<Settlement[]>("/portal/settlements"));

export const getBalance = cache((currency: string) =>
  engine<Balance>(`/portal/balance?fiat_currency=${encodeURIComponent(currency)}`),
);

export const listDeliveries = cache(() => engine<Delivery[]>("/portal/notifications"));

export const listApiKeys = cache(() => engine<ApiKey[]>("/portal/api-keys"));

export const listCorridors = cache(() => engine<Corridor[]>("/portal/corridors"));

/** The tenant's latest KYB case, or null before the first submission. */
export const getLatestKyb = cache(async (): Promise<KybCase | null> => {
  try {
    return await engine<KybCase>("/portal/kyb");
  } catch (err) {
    if (err instanceof EngineError && err.status === 404) return null;
    throw err;
  }
});
