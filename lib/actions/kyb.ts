"use server";

import { refresh } from "next/cache";
import { EngineError, engine, errorMessage } from "@/lib/engine/client";
import type { KybCase } from "@/lib/engine/types";
import { isCacImage } from "@/lib/cac-certificate";

export type KybState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "approved" }
  | { status: "hold" }
  | { status: "rejected" };

/**
 * Field keys the engine's NGN jurisdiction requires
 * (payment-engine-v2/docs/KYB_JURISDICTION_REQUIREMENTS.md). Youverify
 * checks cac_registration_number, tin and director_bvn/director_name.
 */
const NGN_FIELDS = [
  "cac_registration_number",
  "tin",
  "proof_of_business_address",
  "business_description",
  "expected_transaction_volume",
  "director_name",
  "director_bvn",
] as const;

export async function submitKyb(_prev: KybState, form: FormData): Promise<KybState> {
  const currencies = form.getAll("currency").map(String).filter(Boolean);
  if (currencies.length === 0) return { status: "error", message: "Choose at least one settlement currency." };

  const submitted: Record<string, string> = {};
  for (const key of NGN_FIELDS) {
    const value = String(form.get(key) ?? "").trim();
    if (!value) return { status: "error", message: "Fill in every field before submitting." };
    submitted[key] = value;
  }
  if (!/^\d{11}$/.test(submitted.director_bvn)) return { status: "error", message: "BVN must be 11 digits." };

  // Not an engine requirement: the reviewer checks it by eye, so the portal
  // insists on it. The browser has already downscaled it to a JPEG.
  const certificate = form.get("cac_certificate");
  if (!certificate) return { status: "error", message: "Upload a photo or scan of your CAC certificate." };
  if (!isCacImage(certificate)) return { status: "error", message: "That CAC certificate image couldn't be used. Upload it again as a JPG or PNG." };
  submitted.cac_certificate = certificate;

  let result: KybCase;
  try {
    result = await engine<KybCase>("/portal/kyb", {
      method: "POST",
      body: { submitted_data: submitted, declared_currencies: currencies },
    });
  } catch (err) {
    // Already in the review queue: show that rather than an error.
    if (err instanceof EngineError && err.status === 409) return { status: "hold" };
    if (err instanceof EngineError && err.status === 429) {
      console.error(`[engine] submit kyb: 429 ${err.message}`);
      return { status: "error", message: "You've reached today's limit for verification attempts. Try again tomorrow or contact support." };
    }
    return { status: "error", message: errorMessage(err, "submit kyb", "Your details could not be submitted. Check every field and try again.") };
  }

  if (result.status === "approved") {
    // The tenant is now active: re-render the sidebar and this page.
    refresh();
    return { status: "approved" };
  }
  return { status: result.status };
}
