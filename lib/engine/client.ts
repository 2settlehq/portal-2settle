import "server-only";
import { redirect } from "next/navigation";
import { type Env, engineBaseUrl } from "./config";
import { adminToken, currentAdminEnv, currentEnv, sessionToken } from "./session";

export class EngineError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "EngineError";
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  /** Defaults to the environment selected in the portal. */
  env?: Env;
};

async function send(env: Env, path: string, token: string | null, opts: RequestOptions) {
  const base = engineBaseUrl(env);
  if (!base) throw new EngineError(503, `The ${env} environment is not configured.`);

  let res: Response;
  try {
    res = await fetch(base + path, {
      method: opts.method ?? "GET",
      headers: {
        Accept: "application/json",
        ...(opts.body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new EngineError(502, "Could not reach the payment engine. Try again in a moment.");
  }

  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    const reported = (data as { error?: unknown } | null)?.error;
    throw new EngineError(res.status, typeof reported === "string" && reported ? reported : `Request failed (${res.status})`);
  }
  return data;
}

/** Unauthenticated portal routes: register, login, verify. */
export function enginePublic<T>(env: Env, path: string, opts: RequestOptions = {}): Promise<T> {
  return send(env, path, null, opts) as Promise<T>;
}

/**
 * Authenticated portal routes. A missing or rejected session sends the
 * user back to sign-in for the current environment.
 */
export async function engine<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const env = opts.env ?? (await currentEnv());
  const token = await sessionToken(env);
  if (!token) redirect(`/sign-in?env=${env}`);
  try {
    return (await send(env, path, token, opts)) as T;
  } catch (err) {
    if (err instanceof EngineError && err.status === 401) redirect(`/sign-in?env=${env}&expired=1`);
    throw err;
  }
}

/**
 * Admin routes (/admin/*), with the signed-in 2settle admin's session.
 * A missing or rejected admin session sends them to the admin sign-in.
 */
export async function engineAdmin<T>(path: string, opts: Omit<RequestOptions, "env"> = {}): Promise<T> {
  const env = await currentAdminEnv();
  const token = await adminToken(env);
  if (!token) redirect("/admin/sign-in");
  try {
    return (await send(env, "/admin" + path, token, opts)) as T;
  } catch (err) {
    if (err instanceof EngineError && err.status === 401) redirect("/admin/sign-in?expired=1");
    throw err;
  }
}

export const GENERIC_ERROR = "Something went wrong. Try again in a moment.";

/**
 * Turns an engine failure into a fixed, user-safe message for a form.
 *
 * The engine's own error text never reaches the browser: it describes
 * internals (validation rules, allowlists, which records exist) that would
 * help someone probe the API. It is logged on the server instead, under
 * `context`, so it can still be debugged.
 *
 * `fallback` replaces the generic message for client errors (4xx) where
 * the caller can say something more useful without echoing the engine.
 * Anything that isn't an EngineError (including Next's redirect) is
 * rethrown untouched.
 */
export function errorMessage(err: unknown, context: string, fallback: string = GENERIC_ERROR): string {
  if (!(err instanceof EngineError)) throw err;

  console.error(`[engine] ${context}: ${err.status} ${err.message}`);

  if (err.status === 429) return "Too many attempts. Wait a minute and try again.";
  if (err.status >= 500) return "2settle is not responding right now. Try again in a moment.";
  return fallback;
}
