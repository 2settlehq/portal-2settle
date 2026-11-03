import "server-only";
import { cache } from "react";
import { engine } from "./client";
import type { ApiKey, Balance, Corridor, Delivery, Me, PaymentSession, Settlement } from "./types";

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
