"use client";

import { useState } from "react";
import { PaymentsTable } from "@/components/payments-table";
import { PAYMENTS, STAGE_TABS, STATUS_STAGE, TOTAL_PAYMENTS, type PaymentStage } from "@/lib/payments";

export function PaymentsList() {
  const [stage, setStage] = useState<PaymentStage | "all">("all");
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const rows = PAYMENTS.filter(
    (p) => (stage === "all" || STATUS_STAGE[p.status] === stage) && (!q || p.fullId.includes(q)),
  );
  const filtered = stage !== "all" || q !== "";

  return (
    <>
      <div className="tabs" role="group" aria-label="Filter by stage">
        {STAGE_TABS.map((t) => (
          <button
            key={t.id}
            className={`tab${t.id === stage ? " on" : ""}`}
            type="button"
            aria-pressed={t.id === stage}
            onClick={() => setStage(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="row">
        <label className="field" style={{ flex: "1 1 280px" }}>
          <span className="hint">Search</span>
          <input
            className="input"
            type="search"
            placeholder="Search by payment ID"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label className="field" style={{ flex: "0 1 180px" }}>
          <span className="hint">Date</span>
          <select className="input" defaultValue="15">
            <option value="15">Last 15 days</option>
            <option value="30">Last 30 days</option>
            <option value="all">All time</option>
          </select>
        </label>
        <label className="field" style={{ flex: "0 1 180px" }}>
          <span className="hint">Currency</span>
          <select className="input" defaultValue="all">
            <option value="all">All currencies</option>
            <option value="NGN">NGN</option>
          </select>
        </label>
      </div>

      <PaymentsTable rows={rows} empty={q ? `No payments match “${query.trim()}”.` : "No payments in this stage."} />

      <div className="row" style={{ justifyContent: "space-between" }}>
        <span className="sub" aria-live="polite">
          {filtered ? `${rows.length} matching` : `Showing ${rows.length} of ${TOTAL_PAYMENTS}`}
        </span>
        <span className="row">
          <button className="btn" type="button" disabled>Previous</button>
          <button className="btn" type="button" disabled title="More demo data is not available">Next</button>
        </span>
      </div>
    </>
  );
}
