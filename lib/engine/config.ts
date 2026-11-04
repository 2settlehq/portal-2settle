import "server-only";
import { headers } from "next/headers";

export type Env = "live" | "sandbox";

/**
 * Live and sandbox are two independent engine deployments (separate
 * databases, separate tenant accounts), so each has its own base URL and
 * its own portal session. See payment-engine-v2/docs/SANDBOX_PLAN.md.
 */
const BASE_URLS: Record<Env, string | undefined> = {
  live: process.env.ENGINE_URL || "https://api.2settle.io/v2",
  sandbox: process.env.ENGINE_SANDBOX_URL || undefined,
};

export function engineBaseUrl(env: Env): string | null {
  const url = BASE_URLS[env];
  return url ? url.replace(/\/+$/, "") : null;
}

export function isEnvConfigured(env: Env) {
  return engineBaseUrl(env) !== null;
}

/**
 * This dashboard's own address, sent to the engine as `portal_url` on login
 * and register. The engine emails `{portal_url}/verify?token=…`, which is
 * app/verify. The engine only accepts origins on its PORTAL_ALLOWED_ORIGINS.
 *
 * PORTAL_URL wins when set. Otherwise it comes from the request, which is
 * fine locally; set PORTAL_URL in production so the link never depends on
 * a Host header.
 */
export async function portalUrl(): Promise<string> {
  const configured = process.env.PORTAL_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");

  const h = await headers();
  const first = (v: string | null) => v?.split(",")[0].trim() || null;
  const host = first(h.get("x-forwarded-host")) ?? h.get("host") ?? "localhost:3000";
  const proto = first(h.get("x-forwarded-proto")) ?? (process.env.NODE_ENV === "production" ? "https" : "http");
  return `${proto}://${host}`;
}

export function parseEnv(value: string | undefined | null): Env {
  return value === "sandbox" ? "sandbox" : "live";
}
