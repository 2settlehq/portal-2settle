"use client";

import { useState } from "react";
import { CopyButton } from "@/components/copy-button";

type ApiKey = { token: string; active: boolean; created: string; revoked: string | null };

// Demo data.
const INITIAL_KEYS: ApiKey[] = [
  { token: "pk_a1b2…e5f6", active: true, created: "Oct 28, 2026", revoked: null },
  { token: "pk_77c3…09ad", active: true, created: "Sep 14, 2026", revoked: null },
  { token: "pk_d40e…3b18", active: false, created: "Sep 1, 2026", revoked: "Sep 14, 2026" },
];

function hex(bytes: number) {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return Array.from(buf, (b) => b.toString(16).padStart(2, "0")).join("");
}

function today() {
  return new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function ApiKeysManager() {
  const [keys, setKeys] = useState(INITIAL_KEYS);
  const [fresh, setFresh] = useState<{ key: string; secret: string } | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);

  function create() {
    // Demo values only. Real keys are issued by the 2settle API.
    const id = hex(12);
    const key = `pk_demo_${id}`;
    setFresh({ key, secret: `demo_secret_${hex(16)}` });
    setConfirming(null);
    setKeys((ks) => [{ token: `pk_${id.slice(0, 4)}…${id.slice(-4)}`, active: true, created: today(), revoked: null }, ...ks]);
  }

  function revoke() {
    const target = confirming;
    setConfirming(null);
    setKeys((ks) => ks.map((k) => (k.token === target ? { ...k, active: false, revoked: today() } : k)));
  }

  return (
    <>
      <div className="head">
        <div>
          <h1>API keys</h1>
          <p className="sub">Each key has a secret your backend uses to sign requests.</p>
        </div>
        <button className="btn pri" type="button" onClick={create}>Create API key</button>
      </div>

      {fresh && (
        <section className="card stack" aria-live="polite">
          <h2>Copy your secret now</h2>
          <p className="sub">The HMAC secret is shown once. If you lose it, create a new key and revoke this one.</p>
          <div className="field">
            API key
            <span className="secret">
              <span className="mono">{fresh.key}</span>
              <CopyButton value={fresh.key} />
            </span>
          </div>
          <div className="field">
            HMAC secret
            <span className="secret">
              <span className="mono">{fresh.secret}</span>
              <CopyButton value={fresh.secret} />
            </span>
          </div>
          <div>
            <button className="btn" type="button" onClick={() => setFresh(null)}>I have saved it</button>
          </div>
        </section>
      )}

      {confirming && (
        <section className="banner bad" role="alertdialog" aria-label="Confirm revoke">
          <span>
            Revoke <span className="mono">{confirming}</span>? Requests signed with this key will start failing at once. This cannot be undone.
          </span>
          <span className="row">
            <button className="btn" type="button" onClick={() => setConfirming(null)}>Cancel</button>
            <button className="btn danger" type="button" onClick={revoke}>Revoke key</button>
          </span>
        </section>
      )}

      <div className="tbox">
        <table>
          <thead>
            <tr>
              <th>Key</th>
              <th>Status</th>
              <th>Created</th>
              <th>Revoked</th>
              <th className="r">Action</th>
            </tr>
          </thead>
          <tbody>
            {keys.map((k) => (
              <tr key={k.token}>
                <td className="mono">{k.token}</td>
                <td>
                  <span className={`badge ${k.active ? "ok" : ""}`}>{k.active ? "Active" : "Revoked"}</span>
                </td>
                <td className="sub" data-l="Created">{k.created}</td>
                <td className="sub" data-l="Revoked">{k.revoked ?? "—"}</td>
                <td className="r">
                  {k.active && (
                    <button className="btn danger sm" type="button" onClick={() => setConfirming(k.token)}>Revoke</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
