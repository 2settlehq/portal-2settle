"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { CopyButton } from "@/components/copy-button";
import { createApiKey, revokeApiKey } from "@/lib/actions/developer";

export type KeyRow = { id: string; token: string; active: boolean; created: string; revoked: string | null };

export function ApiKeysManager({ rows, verified }: { rows: KeyRow[]; verified: boolean }) {
  const [fresh, setFresh] = useState<{ apiKey: string; secret: string } | null>(null);
  const [confirming, setConfirming] = useState<KeyRow | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [creating, startCreate] = useTransition();
  const [revoking, startRevoke] = useTransition();

  function create() {
    setError(null);
    setConfirming(null);
    startCreate(async () => {
      const res = await createApiKey();
      if (res.ok) setFresh({ apiKey: res.apiKey, secret: res.secret });
      else setError(res.message);
    });
  }

  function revoke() {
    if (!confirming) return;
    const target = confirming;
    setError(null);
    startRevoke(async () => {
      const res = await revokeApiKey(target.id);
      if (!res.ok) setError(res.message);
      setConfirming(null);
    });
  }

  return (
    <>
      <div className="head">
        <div>
          <h1>API keys</h1>
          <p className="sub">Each key has a secret your backend uses to sign requests.</p>
        </div>
        <button className="btn pri" type="button" onClick={create} disabled={creating || !verified} title={verified ? undefined : "Verify your business first"}>
          {creating ? "Creating…" : "Create API key"}
        </button>
      </div>

      {!verified && (
        <div className="banner info" role="status">
          <span>API keys unlock once your business is verified.</span>
          <Link href="/verification">Verify your business</Link>
        </div>
      )}

      {error && (
        <p className="banner bad" role="alert">{error}</p>
      )}

      {fresh && (
        <section className="card stack" aria-live="polite">
          <h2>Copy your secret now</h2>
          <p className="sub">The HMAC secret is shown once. If you lose it, create a new key and revoke this one.</p>
          <div className="field">
            API key
            <span className="secret">
              <span className="mono">{fresh.apiKey}</span>
              <CopyButton value={fresh.apiKey} />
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
            Revoke <span className="mono">{confirming.token}</span>? Requests signed with this key will start failing at once. This cannot be undone.
          </span>
          <span className="row">
            <button className="btn" type="button" onClick={() => setConfirming(null)} disabled={revoking}>Cancel</button>
            <button className="btn danger" type="button" onClick={revoke} disabled={revoking}>{revoking ? "Revoking…" : "Revoke key"}</button>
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
            {rows.length === 0 ? (
              <tr>
                <td className="empty" colSpan={5}>No API keys yet.</td>
              </tr>
            ) : (
              rows.map((k) => (
                <tr key={k.id}>
                  <td className="mono">{k.token}</td>
                  <td>
                    <span className={`badge ${k.active ? "ok" : ""}`}>{k.active ? "Active" : "Revoked"}</span>
                  </td>
                  <td className="sub" data-l="Created">{k.created}</td>
                  <td className="sub" data-l="Revoked">{k.revoked ?? "—"}</td>
                  <td className="r">
                    {k.active && (
                      <button className="btn danger sm" type="button" onClick={() => setConfirming(k)}>Revoke</button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
