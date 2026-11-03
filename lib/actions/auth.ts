"use server";

import { redirect } from "next/navigation";
import { EngineError, engine, enginePublic, errorMessage } from "@/lib/engine/client";
import { type Env, isEnvConfigured, parseEnv } from "@/lib/engine/config";
import { currentEnv, endSession, loginEnv, rememberLoginEnv, sessionToken, setEnvCookie, startSession } from "@/lib/engine/session";
import type { Me } from "@/lib/engine/types";

export type AuthFormState = { status: "idle" } | { status: "sent"; email: string } | { status: "error"; message: string };

function field(form: FormData, name: string) {
  return String(form.get(name) ?? "").trim();
}

function envFrom(form: FormData): Env | null {
  const env = parseEnv(field(form, "env"));
  return isEnvConfigured(env) ? env : null;
}

export async function requestLink(_prev: AuthFormState, form: FormData): Promise<AuthFormState> {
  const email = field(form, "email");
  const env = envFrom(form);
  if (!env) return { status: "error", message: "Sandbox is not available yet." };
  if (!email) return { status: "error", message: "Enter your work email." };

  try {
    // The engine answers the same way whether or not the email is registered.
    await enginePublic(env, "/portal/login", { method: "POST", body: { email } });
  } catch (err) {
    return { status: "error", message: errorMessage(err) };
  }
  await rememberLoginEnv(env);
  return { status: "sent", email };
}

export async function register(_prev: AuthFormState, form: FormData): Promise<AuthFormState> {
  const name = field(form, "business");
  const email = field(form, "email");
  const env = envFrom(form);
  if (!env) return { status: "error", message: "Sandbox is not available yet." };
  if (!name || !email) return { status: "error", message: "Enter your business name and work email." };

  try {
    await enginePublic(env, "/portal/register", { method: "POST", body: { name, email } });
  } catch (err) {
    if (err instanceof EngineError && err.status === 409) {
      return { status: "error", message: "That email already has an account. Sign in instead." };
    }
    return { status: "error", message: errorMessage(err) };
  }
  await rememberLoginEnv(env);
  return { status: "sent", email };
}

export type VerifyState = { status: "idle" } | { status: "invalid" } | { status: "error"; message: string };

/**
 * Redeems a magic link. Runs from a button press rather than on page load,
 * so mail scanners that open links cannot use up the single-use token.
 */
export async function redeemLink(_prev: VerifyState, form: FormData): Promise<VerifyState> {
  const token = field(form, "token");
  if (!token) return { status: "invalid" };

  // Try the environment the link was requested from first. A link opened in
  // another browser has no hint, so fall back to the other environment.
  const first = (await loginEnv()) ?? "live";
  const order = [first, first === "live" ? "sandbox" : "live"].filter((e) => isEnvConfigured(e as Env)) as Env[];

  for (const env of order) {
    let sessionTokenValue: string;
    try {
      const res = await enginePublic<{ token: string }>(env, `/portal/verify?token=${encodeURIComponent(token)}`);
      sessionTokenValue = res.token;
    } catch (err) {
      if (err instanceof EngineError && (err.status === 401 || err.status === 400)) continue;
      return { status: "error", message: errorMessage(err) };
    }

    await startSession(env, sessionTokenValue);
    const me = await engine<Me>("/portal/me", { env });
    redirect(me.status === "active" ? "/overview" : "/onboarding");
  }
  return { status: "invalid" };
}

export async function signOut() {
  const env = await currentEnv();
  if (await sessionToken(env)) {
    try {
      await engine("/portal/logout", { method: "POST", env });
    } catch (err) {
      // Sign out locally even if the engine call fails; the token expires on its own.
      if (!(err instanceof EngineError)) throw err;
    }
  }
  await endSession(env);
  redirect(`/sign-in?env=${env}`);
}

export async function switchEnvironment(env: Env) {
  if (!isEnvConfigured(env)) return;
  await setEnvCookie(env);
  if (!(await sessionToken(env))) redirect(`/sign-in?env=${env}`);
  redirect("/overview");
}
