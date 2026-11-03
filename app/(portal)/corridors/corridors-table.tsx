"use client";

import { useOptimistic, useState, useTransition } from "react";
import { setCorridor } from "@/lib/actions/developer";

export type CorridorRow = {
  id: string;
  asset: string;
  network: string;
  fiat: string;
  limits: string;
  fields: string[];
  on: boolean;
  lock: { label: string; why: string } | null;
};

export function CorridorsTable({ rows }: { rows: CorridorRow[] }) {
  const [optimistic, setOptimistic] = useOptimistic(rows, (state, { id, on }: { id: string; on: boolean }) =>
    state.map((r) => (r.id === id ? { ...r, on } : r)),
  );
  const [, start] = useTransition();
  const [error, setError] = useState<{ id: string; message: string } | null>(null);

  function toggle(row: CorridorRow) {
    const next = !row.on;
    setError(null);
    start(async () => {
      setOptimistic({ id: row.id, on: next });
      const res = await setCorridor(row.id, next);
      if (!res.ok) setError({ id: row.id, message: res.message });
    });
  }

  if (rows.length === 0) {
    return (
      <div className="card" style={{ textAlign: "center", padding: "48px 20px" }}>
        <p style={{ fontWeight: 500 }}>No corridors available yet</p>
        <p className="sub">2settle has not opened any routes on this environment.</p>
      </div>
    );
  }

  return (
    <div className="tbox">
      <table style={{ minWidth: 820 }}>
        <thead>
          <tr>
            <th>Route</th>
            <th>Limits per payment</th>
            <th>Payout fields your API must send</th>
            <th>Status</th>
            <th className="r">On</th>
          </tr>
        </thead>
        <tbody>
          {optimistic.map((c) => {
            const name = `${c.asset} on ${c.network} to ${c.fiat}`;
            const rowError = error?.id === c.id ? error.message : null;
            const lockedOn = c.lock !== null && !c.on;
            return (
              <tr key={c.id}>
                <td>
                  <span style={{ fontWeight: 500 }}>
                    {c.asset} → {c.fiat}
                  </span>
                  <br />
                  <span className="hint">{c.network}</span>
                </td>
                <td className="sub num" data-l="Limits per payment">{c.limits}</td>
                <td className="w" data-l="Payout fields">
                  {c.fields.length ? (
                    <span className="chips">
                      {c.fields.map((f) => (
                        <span key={f} className="badge mono">{f}</span>
                      ))}
                    </span>
                  ) : (
                    <span className="sub">None</span>
                  )}
                </td>
                <td className="w">
                  <span className={`badge ${c.lock ? "warn" : c.on ? "ok" : ""}`}>{c.lock ? c.lock.label : c.on ? "On" : "Off"}</span>
                  {(c.lock || rowError) && (
                    <>
                      <br />
                      <span className="hint" style={rowError ? { color: "var(--bad)" } : undefined} role={rowError ? "alert" : undefined}>
                        {rowError ?? c.lock?.why}
                      </span>
                    </>
                  )}
                </td>
                <td className="r">
                  <button
                    className={`switch${c.on ? " on" : ""}`}
                    type="button"
                    role="switch"
                    aria-checked={c.on}
                    aria-label={`Turn ${name} ${c.on ? "off" : "on"}`}
                    disabled={lockedOn || (c.lock?.label === "Unavailable")}
                    onClick={() => toggle(c)}
                  >
                    <i />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
