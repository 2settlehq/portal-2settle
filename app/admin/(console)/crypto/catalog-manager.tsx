"use client";

import { useState, useTransition } from "react";
import {
  type CatalogResult,
  createAsset,
  createNetwork,
  deleteCatalogEntry,
  updateAsset,
  updateNetwork,
} from "@/lib/actions/admin-crypto";
import type { CryptoAsset, CryptoCatalog, CryptoNetwork } from "@/lib/engine/types";

type Feedback = { kind: "ok" | "bad"; text: string } | null;

/** Runs a catalog action and reports its result. */
function useCatalogAction() {
  const [pending, start] = useTransition();
  const [feedback, setFeedback] = useState<Feedback>(null);
  function act(call: () => Promise<CatalogResult>, success: string, onOk?: () => void) {
    setFeedback(null);
    start(async () => {
      const res = await call();
      if (res.ok) {
        setFeedback({ kind: "ok", text: success });
        onOk?.();
      } else {
        setFeedback({ kind: "bad", text: res.message });
      }
    });
  }
  return { pending, feedback, act };
}

function FeedbackBanner({ feedback }: { feedback: Feedback }) {
  if (!feedback) return null;
  return (
    <p className={`banner ${feedback.kind}`} role={feedback.kind === "bad" ? "alert" : "status"}>
      {feedback.text}
    </p>
  );
}

function StatusBadge({ active }: { active: boolean }) {
  return <span className={`badge ${active ? "ok" : ""}`}>{active ? "On" : "Off"}</span>;
}

/** Network checkboxes for an asset. Networks that are off stay selectable but are labelled. */
function NetworkPicker({ networks, value, onChange }: { networks: CryptoNetwork[]; value: string[]; onChange: (v: string[]) => void }) {
  if (networks.length === 0) return <p className="sub">Add a network first.</p>;
  const toggle = (code: string) => onChange(value.includes(code) ? value.filter((c) => c !== code) : [...value, code]);
  return (
    <div className="chips" role="group" aria-label="Networks">
      {networks.map((n) => (
        <label key={n.code} className="row" style={{ gap: 6 }}>
          <input type="checkbox" checked={value.includes(n.code)} onChange={() => toggle(n.code)} />
          <span className="mono">{n.code}</span>
          {!n.active && <span className="hint">(off)</span>}
        </label>
      ))}
    </div>
  );
}

export function CatalogManager({ catalog }: { catalog: CryptoCatalog }) {
  return (
    <div className="stack" style={{ gap: 24 }}>
      <Networks networks={catalog.networks} assets={catalog.assets} />
      <Assets assets={catalog.assets} networks={catalog.networks} />
    </div>
  );
}

// Networks ---------------------------------------------------------------------

function Networks({ networks, assets }: { networks: CryptoNetwork[]; assets: CryptoAsset[] }) {
  const { pending, feedback, act } = useCatalogAction();
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState({ name: "", active: true });
  const [adding, setAdding] = useState({ code: "", name: "", active: true });

  const assetsOn = (code: string) => assets.filter((a) => a.networks.includes(code)).map((a) => a.code);

  return (
    <section className="card stack">
      <div className="head">
        <div>
          <h2>Networks</h2>
          <p className="sub">Blockchains deposits arrive on. The code is what corridors store and what providers receive, so it can&apos;t change later.</p>
        </div>
      </div>

      <form
        className="row"
        style={{ gap: 8, flexWrap: "wrap", alignItems: "flex-end" }}
        onSubmit={(e) => {
          e.preventDefault();
          act(() => createNetwork(adding), `Network ${adding.code.toUpperCase()} added.`, () => setAdding({ code: "", name: "", active: true }));
        }}
      >
        <label className="field" style={{ width: 140 }}>
          Code
          <input className="input mono" value={adding.code} onChange={(e) => setAdding({ ...adding, code: e.target.value.toUpperCase() })} placeholder="TRC20" maxLength={20} required />
        </label>
        <label className="field" style={{ flex: "1 1 200px" }}>
          Name
          <input className="input" value={adding.name} onChange={(e) => setAdding({ ...adding, name: e.target.value })} placeholder="Tron (TRC-20)" required />
        </label>
        <label className="row" style={{ gap: 6, minHeight: 40 }}>
          <input type="checkbox" checked={adding.active} onChange={(e) => setAdding({ ...adding, active: e.target.checked })} /> On
        </label>
        <button className="btn pri" type="submit" disabled={pending}>Add network</button>
      </form>

      <FeedbackBanner feedback={feedback} />

      <div className="tbox">
        <table style={{ minWidth: 640 }}>
          <thead>
            <tr>
              <th>Code</th>
              <th>Name</th>
              <th>Assets on it</th>
              <th>Status</th>
              <th className="r">Actions</th>
            </tr>
          </thead>
          <tbody>
            {networks.length === 0 && (
              <tr>
                <td className="empty" colSpan={5}>No networks yet.</td>
              </tr>
            )}
            {networks.map((n) =>
              editing === n.code ? (
                <tr key={n.code}>
                  <td className="mono">{n.code}</td>
                  <td className="w">
                    <input className="input" aria-label="Name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
                  </td>
                  <td className="w sub">{assetsOn(n.code).join(", ") || "None"}</td>
                  <td>
                    <label className="row" style={{ gap: 6 }}>
                      <input type="checkbox" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} /> On
                    </label>
                  </td>
                  <td className="r">
                    <span className="row" style={{ gap: 6, justifyContent: "flex-end" }}>
                      <button
                        className="btn pri"
                        type="button"
                        disabled={pending}
                        onClick={() => act(() => updateNetwork(n.code, draft), `Network ${n.code} saved.`, () => setEditing(null))}
                      >
                        Save
                      </button>
                      <button className="btn" type="button" onClick={() => setEditing(null)}>Cancel</button>
                    </span>
                  </td>
                </tr>
              ) : (
                <tr key={n.code}>
                  <td className="mono" style={{ fontWeight: 500 }}>{n.code}</td>
                  <td data-l="Name">{n.name}</td>
                  <td className="w" data-l="Assets">
                    {assetsOn(n.code).length ? (
                      <span className="chips">
                        {assetsOn(n.code).map((a) => (
                          <span key={a} className="badge mono">{a}</span>
                        ))}
                      </span>
                    ) : (
                      <span className="sub">None</span>
                    )}
                  </td>
                  <td>
                    <StatusBadge active={n.active} />
                  </td>
                  <td className="r">
                    <span className="row" style={{ gap: 6, justifyContent: "flex-end" }}>
                      <button
                        className="btn"
                        type="button"
                        onClick={() => {
                          setDraft({ name: n.name, active: n.active });
                          setEditing(n.code);
                        }}
                      >
                        Edit
                      </button>
                      <button
                        className="btn"
                        type="button"
                        style={{ color: "var(--bad)" }}
                        disabled={pending}
                        onClick={() => {
                          if (!window.confirm(`Delete network ${n.code}? It's also removed from every asset. This can't be undone.`)) return;
                          act(() => deleteCatalogEntry("network", n.code), `Network ${n.code} deleted.`);
                        }}
                      >
                        Delete
                      </button>
                    </span>
                  </td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// Assets -----------------------------------------------------------------------

function Assets({ assets, networks }: { assets: CryptoAsset[]; networks: CryptoNetwork[] }) {
  const { pending, feedback, act } = useCatalogAction();
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<{ name: string; active: boolean; networks: string[] }>({ name: "", active: true, networks: [] });
  const [adding, setAdding] = useState<{ code: string; name: string; active: boolean; networks: string[] }>({ code: "", name: "", active: true, networks: [] });

  return (
    <section className="card stack">
      <div>
        <h2>Assets</h2>
        <p className="sub">Coins and tokens businesses can be paid in, and the networks each one is available on.</p>
      </div>

      <form
        className="stack"
        style={{ gap: 10 }}
        onSubmit={(e) => {
          e.preventDefault();
          act(() => createAsset(adding), `Asset ${adding.code.toUpperCase()} added.`, () => setAdding({ code: "", name: "", active: true, networks: [] }));
        }}
      >
        <div className="row" style={{ gap: 8, flexWrap: "wrap", alignItems: "flex-end" }}>
          <label className="field" style={{ width: 140 }}>
            Code
            <input className="input mono" value={adding.code} onChange={(e) => setAdding({ ...adding, code: e.target.value.toUpperCase() })} placeholder="USDT" maxLength={20} required />
          </label>
          <label className="field" style={{ flex: "1 1 200px" }}>
            Name
            <input className="input" value={adding.name} onChange={(e) => setAdding({ ...adding, name: e.target.value })} placeholder="Tether USD" required />
          </label>
          <label className="row" style={{ gap: 6, minHeight: 40 }}>
            <input type="checkbox" checked={adding.active} onChange={(e) => setAdding({ ...adding, active: e.target.checked })} /> On
          </label>
        </div>
        <div className="field">
          Available on
          <NetworkPicker networks={networks} value={adding.networks} onChange={(v) => setAdding({ ...adding, networks: v })} />
        </div>
        <div>
          <button className="btn pri" type="submit" disabled={pending}>Add asset</button>
        </div>
      </form>

      <FeedbackBanner feedback={feedback} />

      <div className="tbox">
        <table style={{ minWidth: 640 }}>
          <thead>
            <tr>
              <th>Code</th>
              <th>Name</th>
              <th>Networks</th>
              <th>Status</th>
              <th className="r">Actions</th>
            </tr>
          </thead>
          <tbody>
            {assets.length === 0 && (
              <tr>
                <td className="empty" colSpan={5}>No assets yet.</td>
              </tr>
            )}
            {assets.map((a) =>
              editing === a.code ? (
                <tr key={a.code}>
                  <td className="mono">{a.code}</td>
                  <td className="w">
                    <input className="input" aria-label="Name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
                  </td>
                  <td className="w">
                    <NetworkPicker networks={networks} value={draft.networks} onChange={(v) => setDraft({ ...draft, networks: v })} />
                  </td>
                  <td>
                    <label className="row" style={{ gap: 6 }}>
                      <input type="checkbox" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} /> On
                    </label>
                  </td>
                  <td className="r">
                    <span className="row" style={{ gap: 6, justifyContent: "flex-end" }}>
                      <button
                        className="btn pri"
                        type="button"
                        disabled={pending}
                        onClick={() => act(() => updateAsset(a.code, draft), `Asset ${a.code} saved.`, () => setEditing(null))}
                      >
                        Save
                      </button>
                      <button className="btn" type="button" onClick={() => setEditing(null)}>Cancel</button>
                    </span>
                  </td>
                </tr>
              ) : (
                <tr key={a.code}>
                  <td className="mono" style={{ fontWeight: 500 }}>{a.code}</td>
                  <td data-l="Name">{a.name}</td>
                  <td className="w" data-l="Networks">
                    {a.networks.length ? (
                      <span className="chips">
                        {a.networks.map((n) => (
                          <span key={n} className="badge mono">{n}</span>
                        ))}
                      </span>
                    ) : (
                      <span className="badge warn">No networks</span>
                    )}
                  </td>
                  <td>
                    <StatusBadge active={a.active} />
                  </td>
                  <td className="r">
                    <span className="row" style={{ gap: 6, justifyContent: "flex-end" }}>
                      <button
                        className="btn"
                        type="button"
                        onClick={() => {
                          setDraft({ name: a.name, active: a.active, networks: a.networks });
                          setEditing(a.code);
                        }}
                      >
                        Edit
                      </button>
                      <button
                        className="btn"
                        type="button"
                        style={{ color: "var(--bad)" }}
                        disabled={pending}
                        onClick={() => {
                          if (!window.confirm(`Delete asset ${a.code}? This can't be undone.`)) return;
                          act(() => deleteCatalogEntry("asset", a.code), `Asset ${a.code} deleted.`);
                        }}
                      >
                        Delete
                      </button>
                    </span>
                  </td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
