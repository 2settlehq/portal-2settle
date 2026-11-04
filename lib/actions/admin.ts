"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { EngineError, engineAdmin, enginePublic, errorMessage } from "@/lib/engine/client";
import { type Env, isEnvConfigured, parseEnv } from "@/lib/engine/config";
import { currentAdminEnv, endAdminSession, startAdminSession } from "@/lib/engine/session";

export type AdminSignInState = { status: "idle" } | { status: "error"; message: string };

export async function adminSignIn(_prev: AdminSignInState, form: FormData): Promise<AdminSignInState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const env: Env = parseEnv(String(form.get("env") ?? ""));
  if (!isEnvConfigured(env)) return { status: "error", message: "That environment is not available." };
  if (!email || !password) return { status: "error", message: "Enter your email and password." };

  let token: string;
  try {
    ({ token } = await enginePublic<{ token: string }>(env, "/admin/login", { method: "POST", body: { email, password } }));
  } catch (err) {
    // The engine answers 401 the same way for an unknown email and a
    // wrong password, and so do we.
    if (err instanceof EngineError && err.status === 401) {
      return { status: "error", message: "Wrong email or password." };
    }
    return { status: "error", message: errorMessage(err, `admin login (${env})`, "Sign-in failed. Try again in a moment.") };
  }

  await startAdminSession(env, token);
  redirect("/admin/verification");
}

export async function adminSignOut() {
  // The engine has no admin logout route; the token expires on its own.
  await endAdminSession(await currentAdminEnv());
  redirect("/admin/sign-in");
}

export type ResolveResult = { ok: true } | { ok: false; message: string };

/** Approve or reject a held KYB case. Approving activates the business. */
export async function resolveKyb(caseId: string, approved: boolean, reason: string): Promise<ResolveResult> {
  const note = reason.trim();
  if (!approved && !note) return { ok: false, message: "Say why you're rejecting this business. It's kept on the case." };

  try {
    await engineAdmin(`/compliance/holds/${encodeURIComponent(caseId)}/resolve`, {
      method: "POST",
      body: { approved, reason: note || "Approved after review" },
    });
  } catch (err) {
    if (err instanceof EngineError && err.status === 409) {
      refresh();
      return { ok: false, message: "Someone else has already resolved this case." };
    }
    return { ok: false, message: errorMessage(err, "resolve kyb", "This case could not be updated. Refresh and try again.") };
  }
  refresh();
  return { ok: true };
}
