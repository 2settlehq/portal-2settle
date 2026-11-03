"use client";

import Link from "next/link";
import { useState } from "react";
import { moneyShort } from "@/lib/engine/display";
import { type OverviewData, RANGE_IDS, type RangeId } from "@/lib/engine/overview";

export function RangeTabs({ range, onChange }: { range: RangeId; onChange?: (r: RangeId) => void }) {
  return (
    <div className="tabs" role="group" aria-label="Date range">
      {RANGE_IDS.map((r) => (
        <button key={r} className={`tab${r === range ? " on" : ""}`} type="button" aria-pressed={r === range} onClick={() => onChange?.(r)}>
          {r} days
        </button>
      ))}
    </div>
  );
}

export function VolumeCard({ data, balance }: { data: OverviewData; balance: { amount: number; currency: string } | null }) {
  const [range, setRange] = useState<RangeId>(14);
  const days = data.days.slice(-range);
  const total = days.reduce((a, d) => a + d.value, 0);
  const max = Math.max(...days.map((d) => d.value));
  const stats = data.stats[range];
  const mid = Math.floor((range - 1) / 2);
  const axis = [days[0].label, days[mid].label, days[range - 1].label];

  return (
    <>
      <div className="head">
        <div>
          <h1>Overview</h1>
          <p className="sub">Your payments and payouts at a glance.</p>
        </div>
        <RangeTabs range={range} onChange={setRange} />
      </div>

      <section className="card">
        <div className="kv">
          <div>
            <span className="lab">Settled volume</span>
            <span className="big">{moneyShort(total, data.currency)}</span>
          </div>
          <div>
            <span className="lab">Payments</span>
            <span className="big">{stats.payments}</span>
          </div>
          <div>
            <span className="lab">Settlement success</span>
            <span className="big">{stats.payouts ? `${((stats.payoutsOk / stats.payouts) * 100).toFixed(1)}%` : "—"}</span>
            <span className="hint">
              {stats.payouts ? `${stats.payoutsOk} of ${stats.payouts} payouts` : "No finished payouts yet"}
            </span>
          </div>
          <div>
            <span className="lab">Payable balance</span>
            <span className="big">{balance ? moneyShort(balance.amount, balance.currency) : "—"}</span>
            <Link href="/balance" style={{ fontSize: 12 }}>View balance</Link>
          </div>
        </div>

        <div style={{ marginTop: 24 }}>
          <div className="lab" style={{ marginBottom: 12 }}>Settled volume per day ({data.currency})</div>
          <div className="bars" role="img" aria-label={`Bar chart of settled volume per day. Total ${moneyShort(total, data.currency)} over ${range} days.`}>
            {days.map((d) => (
              <div key={d.key} className="bar" title={`${d.label}: ${moneyShort(d.value, data.currency)}`}>
                <i style={{ height: max > 0 ? `${Math.max((d.value / max) * 100, d.value > 0 ? 2 : 0)}%` : 0 }} />
              </div>
            ))}
          </div>
          <div className="xaxis">
            {axis.map((a, i) => (
              <span key={i}>{a}</span>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
