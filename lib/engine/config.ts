import "server-only";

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

export function parseEnv(value: string | undefined | null): Env {
  return value === "sandbox" ? "sandbox" : "live";
}
