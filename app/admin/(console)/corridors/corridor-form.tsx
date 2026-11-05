"use client";

import Link from "next/link";
import { type FormEvent, useActionState, useState, useTransition } from "react";
import { type CorridorFormState, createCorridor, updateCorridor } from "@/lib/actions/admin-corridors";
import type { AdminCorridor, AdminProviders, ProviderType } from "@/lib/engine/types";

const IDLE: CorridorFormState = { status: "idle" };

const PROVIDER_SECTIONS: { type: ProviderType; title: string; help: string }[] = [
  { type: "collection", title: "Collection", help: "Receives the crypto deposit. At least one." },
  { type: "settlement", title: "Settlement", help: "Sends the fiat payout. At least one. Lower priority is tried first; the rest are fallbacks." },
  { type: "compliance", title: "Transaction screening", help: "Optional. Screens each payment before deposit instructions are issued." },
];

const hours = (seconds?: number) => (seconds ? String(Math.round((seconds / 3600) * 100) / 100) : "24");

/**
 * Create a corridor, or edit one when `corridor` is given. When editing,
 * asset, network and currency are read-only: the engine never changes them.
 */
export function CorridorForm({ providers, corridor }: { providers: AdminProviders; corridor?: AdminCorridor }) {
  const editing = corridor !== undefined;
  const [state, action] = useActionState(editing ? updateCorridor.bind(null, corridor.id) : createCorridor, IDLE);
  const [pending, start] = useTransition();
  const [fiat, setFiat] = useState(corridor?.fiat_currency ?? "NGN");
  const [dirty, setDirty] = useState(false);

  const current = new Map((corridor?.providers ?? []).map((p) => [`${p.type}:${p.name}`, p.priority]));
  const [chosen, setChosen] = useState<Set<string>>(new Set(current.keys()));

  // A binding to a provider this engine no longer lists still shows, so
  // saving doesn't silently drop it.
  const optionsFor = (type: ProviderType) => {
    const listed = providers[type] ?? [];
    const extra = (corridor?.providers ?? [])
      .filter((p) => p.type === type && !listed.some((o) => o.name === p.name))
      .map((p) => ({ name: p.name, enabled: false }));
    return [...listed, ...extra];
  };

  // Submit by hand so React doesn't clear the form when the action returns
  // an error; the admin only has to fix the field that's wrong.
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setDirty(false);
    start(() => action(data));
  }

  const error = state.status === "error" ? state : null;
  const invalid = (field: string) => (error?.field === field ? true : undefined);
  const toggle = (key: string) =>
    setChosen((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  const unconfigured = PROVIDER_SECTIONS.flatMap(({ type }) =>
    optionsFor(type).filter((p) => !p.enabled && chosen.has(`${type}:${p.name}`)).map((p) => p.name),
  );

  return (
    <form className="stack" style={{ gap: 16 }} onSubmit={onSubmit} onChange={() => setDirty(true)} noValidate>
      <section className="card stack">
        <h2>Route</h2>
        {editing && <p className="hint" style={{ marginTop: 0 }}>Fixed once created. To change these, create a new corridor and switch this one off.</p>}
        <div className="grid2">
          <label className="field">
            Crypto asset
            <input className="input mono" name="crypto_asset" placeholder="USDT" defaultValue={corridor?.crypto_asset} readOnly={editing} autoCapitalize="characters" required aria-invalid={invalid("crypto_asset")} />
          </label>
          <label className="field">
            Network
            <input className="input mono" name="crypto_network" placeholder="TRC20" defaultValue={corridor?.crypto_network} readOnly={editing} autoCapitalize="characters" required aria-invalid={invalid("crypto_network")} />
            {!editing && <span className="hint">Must match the network code the collection provider uses.</span>}
          </label>
        </div>
        <label className="field">
          Payout currency
          <input
            className="input mono"
            name="fiat_currency"
            value={fiat}
            onChange={(e) => setFiat(e.target.value.toUpperCase())}
            readOnly={editing}
            maxLength={3}
            required
            aria-invalid={invalid("fiat_currency")}
          />
          {!editing && fiat.length === 3 && fiat !== "NGN" && (
            <span className="hint" style={{ color: "var(--warn)" }}>
              KYB requirements and the Youverify checks only cover NGN today. Businesses verifying for {fiat} won&apos;t be asked for any documents until requirements are set up for it.
            </span>
          )}
        </label>
      </section>

      <section className="card stack">
        <h2>Limits per payment</h2>
        <div className="grid2">
          <label className="field">
            Minimum ({fiat || "fiat"})
            <input className="input num" name="min_amount_fiat" inputMode="decimal" placeholder="No minimum" defaultValue={corridor?.min_amount_fiat} aria-invalid={invalid("min_amount_fiat")} />
          </label>
          <label className="field">
            Maximum ({fiat || "fiat"})
            <input className="input num" name="max_amount_fiat" inputMode="decimal" placeholder="No maximum" defaultValue={corridor?.max_amount_fiat} aria-invalid={invalid("max_amount_fiat")} />
          </label>
        </div>
        {editing && <p className="hint" style={{ marginTop: 0 }}>Clear a box to remove that limit.</p>}
      </section>

      <section className="card stack">
        <h2>Compliance</h2>
        <label className="field">
          Travel Rule threshold ({fiat || "fiat"})
          <input className="input num" name="travel_rule_threshold_fiat" inputMode="decimal" placeholder="No threshold" defaultValue={corridor?.travel_rule_threshold_fiat} aria-invalid={invalid("travel_rule_threshold_fiat")} />
          <span className="hint">When a business&apos;s volume within the window reaches this, its payments are held for review.</span>
        </label>
        <div className="grid2">
          <label className="field">
            Travel Rule window (hours)
            <input className="input num" name="travel_rule_window_hours" inputMode="decimal" defaultValue={hours(corridor?.travel_rule_window_seconds)} aria-invalid={invalid("travel_rule_window_hours")} />
          </label>
          <label className="field">
            Hold timeout (hours)
            <input className="input num" name="compliance_hold_timeout_hours" inputMode="decimal" defaultValue={hours(corridor?.compliance_hold_timeout_seconds)} aria-invalid={invalid("compliance_hold_timeout_hours")} />
            <span className="hint">How long a held payment waits for a decision.</span>
          </label>
        </div>
      </section>

      <section className="card stack">
        <h2>Payout fields</h2>
        <label className="field">
          Fields a business must send with each payout
          <input
            className="input mono"
            name="required_destination_fields"
            placeholder="account_number, bank_code"
            defaultValue={corridor?.required_destination_fields?.join(", ")}
            aria-invalid={invalid("required_destination_fields")}
          />
          <span className="hint">Comma-separated. Payouts missing any of these are refused before money moves.</span>
        </label>
      </section>

      <section className="card stack" style={error?.field === "providers" ? { outline: "1px solid var(--bad)" } : undefined}>
        <h2>Providers</h2>
        {PROVIDER_SECTIONS.map(({ type, title, help }) => {
          const options = optionsFor(type);
          return (
            <fieldset key={type} className="stack" style={{ border: 0, padding: 0, margin: 0, gap: 8 }}>
              <legend style={{ fontWeight: 500, marginBottom: 4 }}>{title}</legend>
              <p className="hint" style={{ marginTop: 0 }}>{help}</p>
              {options.length === 0 && <p className="sub">None available on this engine.</p>}
              {options.map((p) => {
                const key = `${type}:${p.name}`;
                const on = chosen.has(key);
                return (
                  <div key={key} className="row" style={{ gap: 12, flexWrap: "wrap" }}>
                    <label className="row" style={{ gap: 8, minWidth: 180 }}>
                      <input type="checkbox" name="provider" value={key} checked={on} onChange={() => toggle(key)} />
                      <span className="mono">{p.name}</span>
                      {!p.enabled && <span className="badge warn">not configured</span>}
                    </label>
                    {type !== "compliance" && on && (
                      <label className="row" style={{ gap: 8 }}>
                        <span className="hint">Priority</span>
                        <input className="input num" name={`priority:${key}`} defaultValue={String(current.get(key) ?? 0)} inputMode="numeric" style={{ width: 72 }} />
                      </label>
                    )}
                  </div>
                );
              })}
            </fieldset>
          );
        })}
        {unconfigured.length > 0 && (
          <p className="banner warn" role="status">
            {unconfigured.join(", ")} {unconfigured.length === 1 ? "has" : "have"} no credentials on this engine. Money won&apos;t move through{" "}
            {unconfigured.length === 1 ? "it" : "them"} until the engine is configured.
          </p>
        )}
      </section>

      <section className="card stack">
        <label className="row" style={{ gap: 8 }}>
          <input type="checkbox" name="active" defaultChecked={corridor?.active ?? false} />
          {editing ? "On: businesses can use this corridor" : "Turn on now"}
        </label>
        <p className="hint" style={{ marginTop: 0 }}>
          {editing
            ? "Off stops new payments and hides it from businesses. Payments in progress finish, and businesses keep their opt-in."
            : "Left off, the corridor is saved but hidden from businesses. You can switch it on later."}
        </p>
      </section>

      {error && <p className="banner bad" role="alert">{error.message}</p>}
      {state.status === "saved" && !dirty && <p className="banner ok" role="status">Changes saved.</p>}

      <div className="row">
        <button className="btn pri" type="submit" disabled={pending}>
          {pending ? "Saving…" : editing ? "Save changes" : "Create corridor"}
        </button>
        <Link className="btn" href="/admin/corridors">{editing ? "Back to corridors" : "Cancel"}</Link>
      </div>
    </form>
  );
}
