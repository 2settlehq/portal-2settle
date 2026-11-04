"use server";

import { refresh } from "next/cache";
import { engine, errorMessage } from "@/lib/engine/client";
import type { KybCase } from "@/lib/engine/types";

export type KybState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "approved" }
  | { status: "hold" }
  | { status: "rejected"; reason: string | null };

/**
 * Field keys the engine's NGN jurisdiction requires
 * (payment-engine-v2/docs/KYB_JURISDICTION_REQUIREMENTS.md). The engine
 * only checks that each is a non-empty top-level string.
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

  let result: KybCase;
  try {
    result = await engine<KybCase>("/portal/kyb", {
      method: "POST",
      body: { submitted_data: submitted, declared_currencies: currencies },
    });
  } catch (err) {
    return { status: "error", message: errorMessage(err, "submit kyb", "Your details could not be submitted. Check every field and try again.") };
  }

  if (result.Status === "approved") {
    // The tenant is now active: re-render the sidebar and this page.
    refresh();
    return { status: "approved" };
  }
  if (result.Status === "rejected") return { status: "rejected", reason: result.DecisionReason };
  return { status: "hold" };
}
