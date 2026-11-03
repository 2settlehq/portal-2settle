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
