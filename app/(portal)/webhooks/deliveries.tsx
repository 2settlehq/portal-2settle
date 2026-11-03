"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import type { DeliveryGroup } from "@/lib/engine/display";
import type { Tone } from "@/lib/format";

export type DeliveryRow = {
  id: string;
  event: string;
  channel: string;
  label: string;
  tone: Tone;
  group: DeliveryGroup;
  attempts: number;
  when: string;
  dest: string;
  next: string;
  error: string;
  note: string;
};

const TABS: { id: DeliveryGroup | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "ok", label: "Delivered" },
  { id: "retry", label: "Retrying" },
  { id: "fail", label: "Failed" },
];

/** `?id=` preselects a delivery (used by the overview alert). */
export function Deliveries({ rows }: { rows: DeliveryRow[] }) {
  const requested = useSearchParams().get("id");
  const initial = rows.find((d) => d.id === requested)?.id ?? rows.find((d) => d.group === "fail")?.id ?? rows[0]?.id ?? null;
  return <DeliveryLog key={initial ?? "none"} rows={rows} initial={initial} />;
}

function DeliveryLog({ rows, initial }: { rows: DeliveryRow[]; initial: string | null }) {
  const [tab, setTab] = useState<DeliveryGroup | "all">("all");
  const [selected, setSelected] = useState(initial);

  const shown = tab === "all" ? rows : rows.filter((d) => d.group === tab);
  const cur = rows.find((d) => d.id === selected) ?? null;

  if (rows.length === 0) {
    return (
      <div className="card" style={{ textAlign: "center", padding: "48px 20px" }}>
        <p style={{ fontWeight: 500 }}>No deliveries yet</p>
        <p className="sub">Updates appear here once payments start moving.</p>
      </div>
    );
  }

  return (
    <>
      <div className="tabs" role="group" aria-label="Filter deliveries">
        {TABS.map((t) => (
          <button key={t.id} className={`tab${t.id === tab ? " on" : ""}`} type="button" aria-pressed={t.id === tab} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="split">
        <div className="tbox">
          <table style={{ minWidth: 520 }}>
            <thead>
              <tr>
                <th>Event</th>
                <th>Channel</th>
                <th>Status</th>
                <th className="r">Attempts</th>
                <th className="r">Created</th>
              </tr>
            </thead>
            <tbody>
              {shown.length === 0 ? (
                <tr>
                  <td className="empty" colSpan={5}>No deliveries in this state.</td>
                </tr>
              ) : (
                shown.map((d) => (
                  <tr key={d.id} className={d.id === cur?.id ? "sel" : ""}>
                    <td className="mono">
                      <button className="linkbtn" type="button" aria-pressed={d.id === cur?.id} onClick={() => setSelected(d.id)}>
                        {d.event}
                      </button>
                    </td>
                    <td className="sub">{d.channel}</td>
                    <td>
                      <span className={`badge ${d.tone}`}>{d.label}</span>
                    </td>
                    <td className="r num" data-l="Attempts">{d.attempts}</td>
                    <td className="r sub">{d.when}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {cur && (
          <aside className="card" aria-label="Delivery details" aria-live="polite">
            <div className="row" style={{ justifyContent: "space-between", marginBottom: 12 }}>
              <span className="mono" style={{ fontSize: 12 }}>{cur.event}</span>
              <span className={`badge ${cur.tone}`}>{cur.label}</span>
            </div>
            <div className="dl">
              <span>Sent to</span>
              <span style={{ textAlign: "right", overflowWrap: "anywhere" }}>{cur.dest}</span>
            </div>
            <div className="dl"><span>Attempts</span><span className="num">{cur.attempts}</span></div>
            <div className="dl"><span>Next attempt</span><span style={{ textAlign: "right" }}>{cur.next}</span></div>
            <div className="stack" style={{ marginTop: 12, gap: 6 }}>
              <span className="lab">Last error</span>
              <span className="mono" style={{ fontSize: 12, overflowWrap: "anywhere" }}>{cur.error}</span>
            </div>
            <p className="sub" style={{ marginTop: 12, fontSize: 13 }}>{cur.note}</p>
          </aside>
        )}
      </div>
    </>
  );
}
