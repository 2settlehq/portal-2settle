"use client";

import Link from "next/link";
import { useState } from "react";
import type { AdminCorridor, CryptoCatalog, PayoutCurrency } from "@/lib/engine/types";

type Invalid = (field: string) => true | undefined;

/** "NGN · Nigerian Naira", falling back to the bare code. */
function currencyLabel(code: string) {
  try {
    const name = new Intl.DisplayNames(["en"], { type: "currency" }).of(code);
    return name && name !== code ? `${code} · ${name}` : code;
  } catch {
    return code;
  }
}

/**
 * Asset, network and payout currency, all dropdowns fed by the engine:
 * assets and networks from the crypto catalog, currencies from the payout
 * currencies (those with KYB requirements). Picking an asset fills the
 * network list with exactly that asset's networks that are on, e.g. BTC →
 * BITCOIN, USDT → BEP20, ERC20 or TRC20, and picks it when there's one.
 *
 * Editing: asset and network can change until the corridor's first
 * payment, then they're locked; the currency never changes. A locked
 * dropdown is disabled (so it isn't submitted) and its value goes in a
 * hidden field instead.
 */
export function RouteFields({
  catalog,
  currencies,
  corridor,
  invalid,
  onFiatChange,
}: {
  catalog?: CryptoCatalog;
  currencies?: PayoutCurrency[];
  corridor?: AdminCorridor;
  invalid: Invalid;
  onFiatChange: (code: string) => void;
}) {
  const editing = corridor !== undefined;
  const activeNetworks = new Map((catalog?.networks ?? []).filter((n) => n.active).map((n) => [n.code, n]));
  const allNetworks = new Map((catalog?.networks ?? []).map((n) => [n.code, n]));

  // Assets that are on and on at least one network that's on. When editing,
  // the corridor's own asset always shows, even if it's since been turned off.
  const assets = (catalog?.assets ?? []).filter((a) => (a.active && a.networks.some((c) => activeNetworks.has(c))) || a.code === corridor?.crypto_asset);
  const networksFor = (asset: string) => {
    const nets = (catalog?.assets.find((a) => a.code === asset)?.networks ?? []).filter((c) => activeNetworks.has(c));
    if (corridor && asset === corridor.crypto_asset && !nets.includes(corridor.crypto_network)) nets.unshift(corridor.crypto_network);
    return nets;
  };

  const initialAsset = corridor?.crypto_asset ?? (assets.length === 1 ? assets[0].code : "");
  const [asset, setAsset] = useState(initialAsset);
  const [network, setNetwork] = useState(() => {
    if (corridor) return corridor.crypto_network;
    const nets = networksFor(initialAsset);
    return nets.length === 1 ? nets[0] : "";
  });
  const defaultFiat = corridor?.fiat_currency ?? (currencies?.some((c) => c.code === "NGN") ? "NGN" : currencies?.length === 1 ? currencies[0].code : "");
  const [fiat, setFiat] = useState(defaultFiat);

  if (!editing && (!catalog || !currencies)) {
    return (
      <p className="banner bad" role="alert">
        Couldn&apos;t load the supported {!catalog ? "assets and networks" : "payout currencies"} from the engine, so a corridor can&apos;t be created right
        now. Reload the page; if it keeps happening, check that payment-engine-v2 is running the latest code.
      </p>
    );
  }
  if (!editing && assets.length === 0) {
    return (
      <p className="banner warn" role="status">
        No asset is available on a network that&apos;s on. Add or turn them on under <Link href="/admin/crypto">Crypto</Link> first.
      </p>
    );
  }
  if (!editing && currencies && currencies.length === 0) {
    return (
      <p className="banner warn" role="status">
        No payout currencies yet. A currency becomes available once its KYB requirements are set up on the engine (cmd/jurisdictionctl).
      </p>
    );
  }

  const locked = editing && (Boolean(corridor.has_payment_history) || !catalog);
  const options = networksFor(asset);

  function pickAsset(next: string) {
    setAsset(next);
    const nets = networksFor(next);
    setNetwork(nets.includes(network) ? network : nets.length === 1 ? nets[0] : "");
  }

  const lockHint = !editing
    ? null
    : corridor.has_payment_history
      ? "Locked: payments have used this corridor, so they must keep pointing at the asset and network they ran on. For another one, create a new corridor and switch this one off."
      : !catalog
        ? "Locked: couldn't load the supported assets and networks from the engine. Reload to change them."
        : "Asset and network can be changed until the first payment.";

  return (
    <>
      <div className="grid2">
        <label className="field">
          Crypto asset
          <select className="input" name={locked ? undefined : "crypto_asset"} value={asset} disabled={locked} required aria-invalid={invalid("crypto_asset")} onChange={(e) => pickAsset(e.target.value)}>
            {!editing && <option value="" disabled>Choose an asset</option>}
            {assets.map((a) => (
              <option key={a.code} value={a.code}>
                {a.code} · {a.name}
                {!a.active ? " (off)" : ""}
              </option>
            ))}
            {/* Corridor asset missing from the catalog altogether. */}
            {editing && !assets.some((a) => a.code === corridor.crypto_asset) && <option value={corridor.crypto_asset}>{corridor.crypto_asset}</option>}
          </select>
          {locked && <input type="hidden" name="crypto_asset" value={corridor.crypto_asset} />}
        </label>
        <label className="field">
          Network
          <select className="input" name={locked ? undefined : "crypto_network"} value={network} disabled={locked || !asset} required aria-invalid={invalid("crypto_network")} onChange={(e) => setNetwork(e.target.value)}>
            <option value="" disabled>{asset ? "Choose a network" : "Choose an asset first"}</option>
            {options.map((code) => {
              const n = allNetworks.get(code);
              return (
                <option key={code} value={code}>
                  {code}
                  {n ? ` · ${n.name}` : ""}
                  {corridor && code === corridor.crypto_network && asset === corridor.crypto_asset ? " (current)" : ""}
                  {n && !n.active ? " (off)" : ""}
                </option>
              );
            })}
          </select>
          {locked && <input type="hidden" name="crypto_network" value={corridor.crypto_network} />}
          {!locked && asset && options.length === 0 && <span className="hint" style={{ color: "var(--warn)" }}>{asset} isn&apos;t on any network that&apos;s on.</span>}
        </label>
      </div>
      {lockHint ? (
        <p className="hint" style={{ marginTop: 0 }}>{lockHint}</p>
      ) : (
        <p className="hint" style={{ marginTop: 0 }}>
          Missing an asset or network? Manage them under <Link href="/admin/crypto">Crypto</Link>.
        </p>
      )}

      <label className="field">
        Payout currency
        <select
          className="input"
          name={editing ? undefined : "fiat_currency"}
          value={fiat}
          disabled={editing}
          required
          aria-invalid={invalid("fiat_currency")}
          onChange={(e) => {
            setFiat(e.target.value);
            onFiatChange(e.target.value);
          }}
        >
          {!editing && <option value="" disabled>Choose a currency</option>}
          {editing ? (
            <option value={corridor.fiat_currency}>{currencyLabel(corridor.fiat_currency)}</option>
          ) : (
            currencies?.map((c) => (
              <option key={c.code} value={c.code}>
                {currencyLabel(c.code)}
                {c.jurisdiction ? ` (${c.jurisdiction})` : ""}
              </option>
            ))
          )}
        </select>
        {editing && <input type="hidden" name="fiat_currency" value={corridor.fiat_currency} />}
        <span className="hint">
          {editing
            ? "Fixed once created: business opt-ins and KYB approvals are tied to it."
            : "Only currencies with KYB requirements on the engine are listed, so every business using the corridor is verified for it."}
        </span>
      </label>
    </>
  );
}
