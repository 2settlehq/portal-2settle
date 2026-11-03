"use client";

import Link from "next/link";
import { useState } from "react";
import { PAYABLE_BALANCE_M, RANGES, type RangeId, volumeFor } from "@/lib/overview";

const RANGE_IDS: RangeId[] = [7, 14, 30];

export function VolumeCard() {
  const [range, setRange] = useState<RangeId>(14);
  const { total, days, axis } = volumeFor(range);
  const stats = RANGES[range];
  const success = ((stats.payoutsOk / stats.payouts) * 100).toFixed(1);

  return (
    <>
      <div className="head">
        <div>
          <h1>Overview</h1>
          <p className="sub">Your payments and payouts at a glance.</p>
        </div>
        <div className="tabs" role="group" aria-label="Date range">
          {RANGE_IDS.map((r) => (
            <button key={r} className={`tab${r === range ? " on" : ""}`} type="button" aria-pressed={r === range} onClick={() => setRange(r)}>
              {r} days
            </button>
          ))}
        </div>
      </div>

      <div className="banner bad">
        <span>1 payout failed and 1 webhook could not be delivered.</span>
        <span className="row">
          <Link href="/settlements?id=st_a93f07c6">View payout</Link>
          <Link href="/webhooks?id=d3">View delivery</Link>
        </span>
      </div>

      <section className="card">
        <div className="kv">
          <div>
            <span className="lab">Settled volume</span>
            <span className="big">₦{total.toFixed(2)}M</span>
          </div>
          <div>
            <span className="lab">Payments</span>
            <span className="big">{stats.payments}</span>
          </div>
          <div>
            <span className="lab">Settlement success</span>
            <span className="big">{success}%</span>
            <span className="hint">
              {stats.payoutsOk} of {stats.payouts} payouts
            </span>
          </div>
          <div>
            <span className="lab">Payable balance</span>
            <span className="big">₦{PAYABLE_BALANCE_M.toFixed(2)}M</span>
            <Link href="/balance" style={{ fontSize: 12 }}>View balance</Link>
          </div>
        </div>

        <div style={{ marginTop: 24 }}>
          <div className="lab" style={{ marginBottom: 12 }}>Settled volume per day (NGN)</div>
          <div
            className="bars"
            role="img"
            aria-label={`Bar chart of settled volume per day. Total ₦${total.toFixed(2)} million over ${range} days.`}
          >
            {days.map((d) => (
              <div key={d.label} className="bar" title={`${d.label}: ₦${d.value.toFixed(2)}M`}>
                <i style={{ height: `${d.pct}%` }} />
              </div>
            ))}
          </div>
          <div className="xaxis">
            {axis.map((a) => (
              <span key={a}>{a}</span>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
