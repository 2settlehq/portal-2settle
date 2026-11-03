import "server-only";
import { redirect } from "next/navigation";
import { type Env, engineBaseUrl } from "./config";
import { currentEnv, sessionToken } from "./session";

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
  method?: "GET" | "POST" | "PUT";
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

/** Turns an engine failure into a short message for a form. */
export function errorMessage(err: unknown): string {
  if (err instanceof EngineError) {
    if (err.status === 429) return "Too many attempts. Wait a minute and try again.";
    // Engine errors are Go-style ("tenant: invalid or expired magic link").
    const msg = err.message.replace(/^(?:[a-z_]+: )+/, "");
    return msg.charAt(0).toUpperCase() + msg.slice(1);
  }
  throw err;
}
