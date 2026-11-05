"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { EngineError, engineAdmin, errorMessage } from "@/lib/engine/client";
import type { AdminCorridor, ProviderType } from "@/lib/engine/types";

export type CorridorFormState = { status: "idle" } | { status: "saved" } | { status: "error"; message: string; field?: string };

type Binding = { type: ProviderType; name: string; priority: number };

/** What the form describes, validated and in the engine's units. */
type CorridorInput = {
  crypto_asset: string;
  crypto_network: string;
  fiat_currency: string;
  active: boolean;
  min_amount_fiat: string | null;
  max_amount_fiat: string | null;
  travel_rule_threshold_fiat: string | null;
  travel_rule_window_seconds: number;
  compliance_hold_timeout_seconds: number;
  required_destination_fields: string[];
  providers: Binding[];
};

type Parsed = { ok: true; input: CorridorInput } | { ok: false; state: CorridorFormState };

const PROVIDER_TYPES: ProviderType[] = ["collection", "settlement", "compliance"];
const CODE = /^[A-Z0-9_]{2,20}$/; // same rule as the engine's crypto catalog
const DECIMAL = /^\d+(\.\d+)?$/;
const FIELD_NAME = /^[a-z][a-z0-9_]*$/;
const DEFAULT_WINDOW_SECONDS = 24 * 60 * 60; // the engine's default

const fail = (message: string, field?: string): Parsed => ({ ok: false, state: { status: "error", message, field } });

function text(form: FormData, name: string) {
  return String(form.get(name) ?? "").trim();
}

/**
 * Validates the corridor form. Everything the engine would reject is
 * checked here, so the admin gets a specific message without the engine's
 * own error text being passed through.
 */
function parseCorridorForm(form: FormData): Parsed {
  const crypto_asset = text(form, "crypto_asset").toUpperCase();
  const crypto_network = text(form, "crypto_network").toUpperCase();
  const fiat_currency = text(form, "fiat_currency").toUpperCase();
  if (!CODE.test(crypto_asset)) return fail("Enter the crypto asset code, for example USDT.", "crypto_asset");
  if (!CODE.test(crypto_network)) return fail("Enter the network code, for example TRC20.", "crypto_network");
  if (!/^[A-Z]{3}$/.test(fiat_currency)) return fail("Enter a 3-letter currency code, for example NGN.", "fiat_currency");

  const amounts: Record<string, string | null> = {};
  for (const [field, label] of [
    ["min_amount_fiat", "Minimum"],
    ["max_amount_fiat", "Maximum"],
    ["travel_rule_threshold_fiat", "Travel Rule threshold"],
  ] as const) {
    const v = text(form, field).replace(/,/g, "");
    if (v && (!DECIMAL.test(v) || Number(v) <= 0)) return fail(`${label} must be a positive number.`, field);
    amounts[field] = v || null;
  }
  if (amounts.min_amount_fiat && amounts.max_amount_fiat && Number(amounts.min_amount_fiat) > Number(amounts.max_amount_fiat)) {
    return fail("Minimum can't be more than maximum.", "min_amount_fiat");
  }

  const seconds: Record<string, number> = {};
  for (const [field, label] of [
    ["travel_rule_window_hours", "Travel Rule window"],
    ["compliance_hold_timeout_hours", "Hold timeout"],
  ] as const) {
    const v = text(form, field);
    if (!v) {
      seconds[field] = DEFAULT_WINDOW_SECONDS;
      continue;
    }
    const h = Number(v);
    if (!Number.isFinite(h) || h <= 0) return fail(`${label} must be a positive number of hours.`, field);
    seconds[field] = Math.max(1, Math.round(h * 3600));
  }

  const required_destination_fields = text(form, "required_destination_fields")
    .split(/[\s,]+/)
    .filter(Boolean);
  const badField = required_destination_fields.find((f) => !FIELD_NAME.test(f));
  if (badField) {
    return fail(`"${badField}" isn't a valid field name. Use lowercase letters, digits and underscores, like bank_code.`, "required_destination_fields");
  }
  if (new Set(required_destination_fields).size !== required_destination_fields.length) {
    return fail("A payout field is listed twice.", "required_destination_fields");
  }

  // Each chosen provider arrives as provider=<type>:<name>, with an optional
  // priority:<type>:<name> (lower is tried first).
  const providers: Binding[] = [];
  for (const raw of form.getAll("provider").map(String)) {
    const [type, ...rest] = raw.split(":");
    const name = rest.join(":");
    if (!PROVIDER_TYPES.includes(type as ProviderType) || !name) continue;
    const p = Number(text(form, `priority:${type}:${name}`) || "0");
    if (!Number.isInteger(p) || p < 0) return fail(`Priority for ${name} must be a whole number, 0 or more.`, "providers");
    providers.push({ type: type as ProviderType, name, priority: p });
  }
  if (!providers.some((p) => p.type === "collection")) {
    return fail("Choose at least one collection provider, or payments can't be received.", "providers");
  }
  if (!providers.some((p) => p.type === "settlement")) {
    return fail("Choose at least one settlement provider, or payouts can't be sent.", "providers");
  }

  return {
    ok: true,
    input: {
      crypto_asset,
      crypto_network,
      fiat_currency,
      active: form.get("active") === "on",
      min_amount_fiat: amounts.min_amount_fiat,
      max_amount_fiat: amounts.max_amount_fiat,
      travel_rule_threshold_fiat: amounts.travel_rule_threshold_fiat,
      travel_rule_window_seconds: seconds.travel_rule_window_hours,
      compliance_hold_timeout_seconds: seconds.compliance_hold_timeout_hours,
      required_destination_fields,
      providers,
    },
  };
}

const routeName = (c: { crypto_asset: string; crypto_network: string; fiat_currency: string }) =>
  `${c.crypto_asset} on ${c.crypto_network} to ${c.fiat_currency}`;

// Create ------------------------------------------------------------------

export async function createCorridor(_prev: CorridorFormState, form: FormData): Promise<CorridorFormState> {
  const parsed = parseCorridorForm(form);
  if (!parsed.ok) return parsed.state;
  const { input } = parsed;

  try {
    await engineAdmin("/corridors", {
      method: "POST",
      body: {
        ...input,
        // The engine treats absent as "no limit"; it doesn't take null on create.
        min_amount_fiat: input.min_amount_fiat ?? undefined,
        max_amount_fiat: input.max_amount_fiat ?? undefined,
        travel_rule_threshold_fiat: input.travel_rule_threshold_fiat ?? undefined,
      },
    });
  } catch (err) {
    if (err instanceof EngineError && err.status === 409) {
      return { status: "error", message: `A corridor for ${routeName(input)} already exists. Edit that one instead.` };
    }
    return { status: "error", message: errorMessage(err, "create corridor", "The corridor could not be created. Check the details and try again.") };
  }
  redirect("/admin/corridors?created=1");
}

// Update ------------------------------------------------------------------

const sameBindings = (a: Binding[], b: Binding[]) => {
  const key = (x: Binding) => `${x.type}:${x.name}:${x.priority}`;
  const as = a.map(key).sort();
  const bs = b.map(key).sort();
  return as.length === bs.length && as.every((k, i) => k === bs[i]);
};

/**
 * Saves the corridor's settings (PATCH) and, if they changed, its providers
 * (PUT). Asset, network and currency are fixed after creation; the form
 * shows them read-only and the engine refuses any change.
 */
export async function updateCorridor(id: string, _prev: CorridorFormState, form: FormData): Promise<CorridorFormState> {
  const parsed = parseCorridorForm(form);
  if (!parsed.ok) return parsed.state;
  const { input } = parsed;

  let current: AdminCorridor;
  try {
    current = await engineAdmin<AdminCorridor>(`/corridors/${encodeURIComponent(id)}`);
  } catch (err) {
    if (err instanceof EngineError && err.status === 404) return { status: "error", message: "This corridor no longer exists." };
    return { status: "error", message: errorMessage(err, "load corridor", "The corridor could not be loaded. Refresh and try again.") };
  }

  // Asset and network are only sent when they changed: the engine refuses
  // either once the corridor has carried a payment, or a move onto a pair
  // another corridor already has.
  const assetChanged = input.crypto_asset !== current.crypto_asset.toUpperCase();
  const networkChanged = assetChanged || input.crypto_network !== current.crypto_network.toUpperCase();
  try {
    // Explicit nulls clear a limit; the engine accepts them on PATCH.
    await engineAdmin(`/corridors/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: {
        ...(assetChanged ? { crypto_asset: input.crypto_asset } : {}),
        ...(networkChanged ? { crypto_network: input.crypto_network } : {}),
        active: input.active,
        min_amount_fiat: input.min_amount_fiat,
        max_amount_fiat: input.max_amount_fiat,
        travel_rule_threshold_fiat: input.travel_rule_threshold_fiat,
        travel_rule_window_seconds: input.travel_rule_window_seconds,
        compliance_hold_timeout_seconds: input.compliance_hold_timeout_seconds,
        required_destination_fields: input.required_destination_fields,
      },
    });
  } catch (err) {
    if (networkChanged && err instanceof EngineError && err.status === 409) {
      console.error(`[engine] update corridor network: 409 ${err.message}`);
      return {
        status: "error",
        field: "crypto_network",
        message: current.has_payment_history
          ? "Payments have used this corridor, so its asset and network can't change. Create a new corridor for them and switch this one off."
          : `A corridor for ${input.crypto_asset} on ${input.crypto_network} to ${input.fiat_currency} already exists. Edit that one instead.`,
      };
    }
    if (networkChanged && err instanceof EngineError && err.status === 400) {
      console.error(`[engine] update corridor network: 400 ${err.message}`);
      return {
        status: "error",
        field: "crypto_network",
        message: `${input.crypto_asset} on ${input.crypto_network} isn't available any more. Pick another, or check it under Crypto.`,
      };
    }
    return { status: "error", message: errorMessage(err, "update corridor", "The settings could not be saved. Check the details and try again.") };
  }

  const before = (current.providers ?? []).map(({ type, name, priority }) => ({ type, name, priority }));
  if (!sameBindings(before, input.providers)) {
    try {
      await engineAdmin(`/corridors/${encodeURIComponent(id)}/providers`, { method: "PUT", body: { providers: input.providers } });
    } catch (err) {
      refresh();
      return {
        status: "error",
        field: "providers",
        message: errorMessage(err, "replace corridor providers", "Settings were saved, but the provider changes weren't. Try saving again."),
      };
    }
  }

  refresh();
  return { status: "saved" };
}

// Delete ------------------------------------------------------------------

export type DeleteResult = { ok: false; message: string };

/**
 * Permanently deletes a corridor that has never carried a payment. One with
 * payment history can only be switched off, so its records stay intact.
 */
export async function deleteCorridor(id: string): Promise<DeleteResult> {
  try {
    await engineAdmin(`/corridors/${encodeURIComponent(id)}`, { method: "DELETE" });
  } catch (err) {
    if (err instanceof EngineError && err.status === 409) {
      return { ok: false, message: "This corridor has payment history, so it can't be deleted. Switch it off instead: new payments stop and the history is kept." };
    }
    if (err instanceof EngineError && err.status === 404) redirect("/admin/corridors?deleted=1");
    return { ok: false, message: errorMessage(err, "delete corridor", "The corridor could not be deleted. Refresh and try again.") };
  }
  redirect("/admin/corridors?deleted=1");
}

// On/off --------------------------------------------------------------------

export type ToggleResult = { ok: true } | { ok: false; message: string };

/** Turns a corridor on or off for businesses. Payments in progress finish either way. */
export async function setCorridorActive(id: string, active: boolean): Promise<ToggleResult> {
  try {
    await engineAdmin(`/corridors/${encodeURIComponent(id)}`, { method: "PATCH", body: { active } });
  } catch (err) {
    return { ok: false, message: errorMessage(err, "toggle corridor", "This corridor could not be changed. Refresh and try again.") };
  }
  refresh();
  return { ok: true };
}
