"use server";

import { refresh } from "next/cache";
import { EngineError, engine, errorMessage } from "@/lib/engine/client";

export type ActionResult<T = object> = ({ ok: true } & T) | { ok: false; message: string };

// Corridors ---------------------------------------------------------------

export async function setCorridor(corridorId: string, active: boolean): Promise<ActionResult> {
  try {
    await engine(`/portal/corridors/${encodeURIComponent(corridorId)}`, { method: "POST", body: { active } });
  } catch (err) {
    if (err instanceof EngineError && err.status === 403) {
      return { ok: false, message: "2settle has turned this corridor off for your account. Contact support." };
    }
    return { ok: false, message: errorMessage(err, "set corridor", "This corridor could not be changed. Try again or contact support.") };
  }
  refresh();
  return { ok: true };
}

// API keys ----------------------------------------------------------------

/** The HMAC secret is returned once and never stored by the dashboard. */
export async function createApiKey(): Promise<ActionResult<{ apiKey: string; secret: string }>> {
  let res: { api_key: string; hmac_secret: string };
  try {
    res = await engine("/portal/api-keys", { method: "POST" });
  } catch (err) {
    return { ok: false, message: errorMessage(err, "create api key", "An API key could not be created. Try again or contact support.") };
  }
  refresh();
  return { ok: true, apiKey: res.api_key, secret: res.hmac_secret };
}

export async function revokeApiKey(keyId: string): Promise<ActionResult> {
  try {
    await engine(`/portal/api-keys/${encodeURIComponent(keyId)}/revoke`, { method: "POST" });
  } catch (err) {
    return { ok: false, message: errorMessage(err, "revoke api key", "This key could not be revoked. Refresh the page and try again.") };
  }
  refresh();
  return { ok: true };
}

// Webhook -----------------------------------------------------------------

export async function saveWebhook(url: string): Promise<ActionResult<{ url: string; signingSecret: string | null }>> {
  const trimmed = url.trim();
  let parsed: URL | null = null;
  try {
    parsed = new URL(trimmed);
  } catch {
    parsed = null;
  }
  if (!parsed || parsed.protocol !== "https:") {
    return { ok: false, message: "Enter a full HTTPS address, for example https://example.com/hooks." };
  }

  let res: { webhook_url: string; webhook_signing_secret?: string };
  try {
    res = await engine("/portal/webhook", { method: "PUT", body: { url: trimmed } });
  } catch (err) {
    return { ok: false, message: errorMessage(err, "save webhook", "That webhook address was not accepted. Check it and try again.") };
  }
  refresh();
  return { ok: true, url: res.webhook_url, signingSecret: res.webhook_signing_secret ?? null };
}
