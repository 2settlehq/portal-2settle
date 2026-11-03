"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import type { Tone } from "@/lib/format";

export type SettlementRow = {
  id: string;
  shortId: string;
  paymentId: string;
  paymentShortId: string;
  label: string;
  tone: Tone;
  note: string;
  failed: boolean;
  crypto: string;
  fiat: string;
  fee: string;
  payable: string;
  attempts: number;
  when: string;
};

/** `?id=` preselects a settlement (used by the overview alert and payment detail). */
export function SettlementsView({ rows }: { rows: SettlementRow[] }) {
  const requested = useSearchParams().get("id");
  const initial = rows.find((r) => r.id === requested)?.id ?? rows.find((r) => r.failed)?.id ?? rows[0]?.id ?? null;
  return <Settlements key={initial ?? "none"} rows={rows} initial={initial} />;
}

function Settlements({ rows, initial }: { rows: SettlementRow[]; initial: string | null }) {
  const [selected, setSelected] = useState(initial);
  const cur = rows.find((s) => s.id === selected) ?? null;

  if (rows.length === 0) {
    return (
      <div className="card" style={{ textAlign: "center", padding: "48px 20px" }}>
        <p style={{ fontWeight: 500 }}>No settlements yet</p>
        <p className="sub">A settlement starts once a payment&apos;s deposit is confirmed.</p>
      </div>
    );
  }

  return (
    <div className="split">
      <div className="tbox">
        <table style={{ minWidth: 520 }}>
          <thead>
            <tr>
              <th>Settlement</th>
              <th>Status</th>
              <th className="r">Fiat value</th>
              <th className="r">Payable</th>
              <th className="r">Created</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.id} className={s.id === cur?.id ? "sel" : ""}>
                <td className="mono">
                  <button className="linkbtn" type="button" title={s.id} aria-pressed={s.id === cur?.id} onClick={() => setSelected(s.id)}>
                    {s.shortId}
                  </button>
                </td>
                <td>
                  <span className={`badge ${s.tone}`}>{s.label}</span>
                </td>
                <td className="r num" data-l="Fiat value">{s.fiat}</td>
                <td className="r num" data-l="Payable">{s.payable}</td>
                <td className="r sub">{s.when}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {cur && (
        <aside className="card" aria-label="Settlement details" aria-live="polite">
          <div className="row" style={{ justifyContent: "space-between", marginBottom: 12 }}>
            <span className="mono" title={cur.id}>{cur.shortId}</span>
            <span className={`badge ${cur.tone}`}>{cur.label}</span>
          </div>
          <div className="dl"><span>Crypto</span><span className="num">{cur.crypto}</span></div>
          <div className="dl"><span>Fiat value</span><span className="num">{cur.fiat}</span></div>
          <div className="dl"><span>Fee</span><span className="num">{cur.fee}</span></div>
          <div className="dl"><span>Payable</span><span className="num">{cur.payable}</span></div>
          <div className="dl"><span>Attempts</span><span className="num">{cur.attempts}</span></div>
          <div className="dl">
            <span>Payment</span>
            <Link className="mono" href={`/payments/${cur.paymentId}`} title={cur.paymentId}>{cur.paymentShortId}</Link>
          </div>
          <p className="sub" style={{ marginTop: 12, fontSize: 13 }}>{cur.note}</p>
          {cur.failed && (
            <a className="btn" style={{ marginTop: 12, width: "100%" }} href="#support">Contact support</a>
          )}
        </aside>
      )}
    </div>
  );
}
