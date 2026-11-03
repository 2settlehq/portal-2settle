"use client";

import { useState } from "react";
import { type PaymentRow, PaymentsTable } from "@/components/payments-table";
import { STAGE_TABS, type Stage } from "@/lib/engine/display";

const PAGE_SIZE = 20;
const DAY_MS = 86_400_000;

export function PaymentsList({ rows, now }: { rows: PaymentRow[]; now: number }) {
  const [stage, setStage] = useState<Stage | "all">("all");
  const [query, setQuery] = useState("");
  const [days, setDays] = useState<"15" | "30" | "all">("all");
  const [currency, setCurrency] = useState("all");
  const [page, setPage] = useState(0);

  const currencies = [...new Set(rows.map((r) => r.currency))].sort();
  const q = query.trim().toLowerCase();
  const since = days === "all" ? -Infinity : now - Number(days) * DAY_MS;

  const matching = rows.filter(
    (p) =>
      (stage === "all" || p.stage === stage) &&
      (!q || p.id.toLowerCase().includes(q)) &&
      p.createdAt >= since &&
      (currency === "all" || p.currency === currency),
  );
  const pages = Math.max(1, Math.ceil(matching.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const shown = matching.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);

  // Any filter change goes back to the first page.
  const filter = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setPage(0);
  };

  return (
    <>
      <div className="tabs" role="group" aria-label="Filter by stage">
        {STAGE_TABS.map((t) => (
          <button key={t.id} className={`tab${t.id === stage ? " on" : ""}`} type="button" aria-pressed={t.id === stage} onClick={() => filter(setStage)(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="row">
        <label className="field" style={{ flex: "1 1 280px" }}>
          <span className="hint">Search</span>
          <input className="input" type="search" placeholder="Search by payment ID" value={query} onChange={(e) => filter(setQuery)(e.target.value)} />
        </label>
        <label className="field" style={{ flex: "0 1 180px" }}>
          <span className="hint">Date</span>
          <select className="input" value={days} onChange={(e) => filter(setDays)(e.target.value as typeof days)}>
            <option value="15">Last 15 days</option>
            <option value="30">Last 30 days</option>
            <option value="all">All time</option>
          </select>
        </label>
        <label className="field" style={{ flex: "0 1 180px" }}>
          <span className="hint">Currency</span>
          <select className="input" value={currency} onChange={(e) => filter(setCurrency)(e.target.value)}>
            <option value="all">All currencies</option>
            {currencies.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>

      <PaymentsTable
        rows={shown}
        empty={rows.length === 0 ? "No payments yet. Payments appear here once your backend creates them with an API key." : q ? `No payments match “${query.trim()}”.` : "No payments match these filters."}
      />

      <div className="row" style={{ justifyContent: "space-between" }}>
        <span className="sub" aria-live="polite">
          {matching.length === 0 ? "No results" : `Showing ${current * PAGE_SIZE + 1}–${current * PAGE_SIZE + shown.length} of ${matching.length}`}
        </span>
        <span className="row">
          <button className="btn" type="button" disabled={current === 0} onClick={() => setPage(current - 1)}>Previous</button>
          <button className="btn" type="button" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>Next</button>
        </span>
      </div>
    </>
  );
}
