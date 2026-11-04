import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { type Env, parseEnv } from "./config";
import {
  ADMIN_ENV_COOKIE,
  ADMIN_SESSION_MAX_AGE,
  ENV_COOKIE,
  LOGIN_ENV_COOKIE,
  SESSION_MAX_AGE,
  adminTokenCookie,
  tokenCookie,
} from "./cookies";

const secure = process.env.NODE_ENV === "production";

export async function currentEnv(): Promise<Env> {
  return parseEnv((await cookies()).get(ENV_COOKIE)?.value);
}

export async function sessionToken(env: Env): Promise<string | null> {
  return (await cookies()).get(tokenCookie(env))?.value ?? null;
}

/** Call only from Server Actions or Route Handlers. */
export async function startSession(env: Env, token: string) {
  const jar = await cookies();
  jar.set(tokenCookie(env), token, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  await setEnvCookie(env);
  jar.delete(LOGIN_ENV_COOKIE);
}

export async function endSession(env: Env) {
  (await cookies()).delete(tokenCookie(env));
}

export async function setEnvCookie(env: Env) {
  (await cookies()).set(ENV_COOKIE, env, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
}

export async function rememberLoginEnv(env: Env) {
  (await cookies()).set(LOGIN_ENV_COOKIE, env, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    // A magic link lives for 15 minutes; leave some slack.
    maxAge: 60 * 60,
  });
}

export async function loginEnv(): Promise<Env | null> {
  const v = (await cookies()).get(LOGIN_ENV_COOKIE)?.value;
  return v ? parseEnv(v) : null;
}

// Admin sessions ------------------------------------------------------------

export async function currentAdminEnv(): Promise<Env> {
  return parseEnv((await cookies()).get(ADMIN_ENV_COOKIE)?.value);
}

export async function adminToken(env: Env): Promise<string | null> {
  return (await cookies()).get(adminTokenCookie(env))?.value ?? null;
}

/** Call only from Server Actions or Route Handlers. */
export async function startAdminSession(env: Env, token: string) {
  const jar = await cookies();
  // sameSite strict: admin actions approve businesses, so no cross-site
  // navigation should ever carry this cookie.
  jar.set(adminTokenCookie(env), token, { httpOnly: true, secure, sameSite: "strict", path: "/", maxAge: ADMIN_SESSION_MAX_AGE });
  jar.set(ADMIN_ENV_COOKIE, env, { httpOnly: true, secure, sameSite: "strict", path: "/", maxAge: ADMIN_SESSION_MAX_AGE });
}

export async function endAdminSession(env: Env) {
  (await cookies()).delete(adminTokenCookie(env));
}

/**
 * The request's time, for relative timestamps ("2 min ago"). Marks the
 * caller as request-time so it is never baked into a prerender.
 */
export async function requestTime() {
  await connection();
  return Date.now();
}
