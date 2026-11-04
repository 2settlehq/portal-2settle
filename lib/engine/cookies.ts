// Cookie names shared by server code and proxy.ts. No server-only import so
// the proxy (which runs before rendering) can use them too.

export const ENV_COOKIE = "2s_env";
/** Remembers which environment a magic link was requested from. */
export const LOGIN_ENV_COOKIE = "2s_login_env";

export function tokenCookie(env: "live" | "sandbox") {
  return `2s_token_${env}`;
}

/** Matches the engine's PortalSessionTTL (12 hours). */
export const SESSION_MAX_AGE = 12 * 60 * 60;

// Admin (2settle staff) sessions are a separate credential from tenant
// sessions: different cookie, different engine token space (/admin/*).
export const ADMIN_ENV_COOKIE = "2s_admin_env";

export function adminTokenCookie(env: "live" | "sandbox") {
  return `2s_admin_token_${env}`;
}

/** Matches the engine's default ADMIN_SESSION_TTL (12 hours). */
export const ADMIN_SESSION_MAX_AGE = 12 * 60 * 60;
