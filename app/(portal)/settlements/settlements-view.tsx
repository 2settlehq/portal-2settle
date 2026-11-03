"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { getPayment } from "@/lib/payments";
import { DEFAULT_SETTLEMENT, SETTLEMENTS } from "@/lib/settlements";

export function SettlementsFromUrl() {
  const requested = useSearchParams().get("id");
  const initial = SETTLEMENTS.some((s) => s.id === requested) ? requested! : DEFAULT_SETTLEMENT;
  // Remount when the URL points at a different settlement.
  return <SettlementsView key={initial} initial={initial} />;
}

export function SettlementsView({ initial = DEFAULT_SETTLEMENT }: { initial?: string }) {
  const [selected, setSelected] = useState(initial);
  const cur = SETTLEMENTS.find((s) => s.id === selected) ?? SETTLEMENTS[0];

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
            {SETTLEMENTS.map((s) => (
              <tr key={s.id} className={s.id === cur.id ? "sel" : ""}>
                <td className="mono">
                  <button className="linkbtn" type="button" aria-pressed={s.id === cur.id} onClick={() => setSelected(s.id)}>
                    {s.id}
                  </button>
                </td>
                <td>
                  <span className={`badge ${s.tone}`}>{s.status}</span>
                </td>
                <td className="r num" data-l="Fiat value">{s.fiat}</td>
                <td className="r num" data-l="Payable">{s.payable}</td>
                <td className="r sub">{s.when}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <aside className="card" aria-label="Settlement details" aria-live="polite">
        <div className="row" style={{ justifyContent: "space-between", marginBottom: 12 }}>
          <span className="mono">{cur.id}</span>
          <span className={`badge ${cur.tone}`}>{cur.status}</span>
        </div>
        <div className="dl"><span>Crypto</span><span className="num">{cur.crypto}</span></div>
        <div className="dl"><span>Fiat value</span><span className="num">{cur.fiat}</span></div>
        <div className="dl"><span>Fee</span><span className="num">{cur.fee}</span></div>
        <div className="dl"><span>Payable</span><span className="num">{cur.payable}</span></div>
        <div className="dl"><span>Attempts</span><span className="num">{cur.attempts}</span></div>
        <div className="dl">
          <span>Payment</span>
          {getPayment(cur.paymentId) ? (
            <Link className="mono" href={`/payments/${cur.paymentId}`}>{cur.paymentId}</Link>
          ) : (
            <span className="mono">{cur.paymentId}</span>
          )}
        </div>
        <p className="sub" style={{ marginTop: 12, fontSize: 13 }}>{cur.note}</p>
        {cur.status === "Failed" && (
          <a className="btn" style={{ marginTop: 12, width: "100%" }} href="#support">Contact support</a>
        )}
      </aside>
    </div>
  );
}
