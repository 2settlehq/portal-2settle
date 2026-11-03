"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import type { Tone } from "@/lib/format";

type Group = "ok" | "retry" | "fail";

type Delivery = {
  id: string;
  event: string;
  channel: "Webhook" | "Email";
  status: "Delivered" | "Retrying" | "Failed";
  group: Group;
  tone: Tone;
  attempts: number;
  when: string;
  dest: string;
  next: string;
  error: string;
  note: string;
};

// Demo data.
const ENDPOINT = "acme.example/hooks/payments";
const MAIL = "ops@acme.example";
const FINE = "Delivered. Nothing for you to do.";

const DELIVERIES: Delivery[] = [
  { id: "d1", event: "settlement.completed", channel: "Webhook", status: "Delivered", group: "ok", tone: "ok", attempts: 1, when: "2 min ago", dest: ENDPOINT, next: "—", error: "None", note: FINE },
  { id: "d2", event: "session.deposit_confirmed", channel: "Webhook", status: "Retrying", group: "retry", tone: "warn", attempts: 2, when: "11 min ago", dest: ENDPOINT, next: "In 4 min", error: "HTTP 503 from your endpoint", note: "We will try again automatically." },
  { id: "d3", event: "settlement.failed", channel: "Webhook", status: "Failed", group: "fail", tone: "bad", attempts: 8, when: "1 hr ago", dest: ENDPOINT, next: "None", error: "HTTP 500 from your endpoint", note: "We stopped retrying. Fix your endpoint, then check the payout on Settlements for its current state." },
  { id: "d4", event: "settlement.failed", channel: "Email", status: "Delivered", group: "ok", tone: "ok", attempts: 1, when: "1 hr ago", dest: MAIL, next: "—", error: "None", note: FINE },
  { id: "d5", event: "session.created", channel: "Webhook", status: "Delivered", group: "ok", tone: "ok", attempts: 1, when: "3 hr ago", dest: ENDPOINT, next: "—", error: "None", note: FINE },
];

const TABS: { id: Group | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "ok", label: "Delivered" },
  { id: "retry", label: "Retrying" },
  { id: "fail", label: "Failed" },
];

const DEFAULT_DELIVERY = "d3";

export function DeliveriesFromUrl() {
  const requested = useSearchParams().get("id");
  const initial = DELIVERIES.some((d) => d.id === requested) ? requested! : DEFAULT_DELIVERY;
  return <Deliveries key={initial} initial={initial} />;
}

export function Deliveries({ initial = DEFAULT_DELIVERY }: { initial?: string }) {
  const [tab, setTab] = useState<Group | "all">("all");
  const [selected, setSelected] = useState(initial);

  const rows = tab === "all" ? DELIVERIES : DELIVERIES.filter((d) => d.group === tab);
  const cur = DELIVERIES.find((d) => d.id === selected) ?? DELIVERIES[0];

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
              {rows.map((d) => (
                <tr key={d.id} className={d.id === cur.id ? "sel" : ""}>
                  <td className="mono">
                    <button className="linkbtn" type="button" aria-pressed={d.id === cur.id} onClick={() => setSelected(d.id)}>
                      {d.event}
                    </button>
                  </td>
                  <td className="sub">{d.channel}</td>
                  <td>
                    <span className={`badge ${d.tone}`}>{d.status}</span>
                  </td>
                  <td className="r num" data-l="Attempts">{d.attempts}</td>
                  <td className="r sub">{d.when}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <aside className="card" aria-label="Delivery details" aria-live="polite">
          <div className="row" style={{ justifyContent: "space-between", marginBottom: 12 }}>
            <span className="mono" style={{ fontSize: 12 }}>{cur.event}</span>
            <span className={`badge ${cur.tone}`}>{cur.status}</span>
          </div>
          <div className="dl">
            <span>Sent to</span>
            <span style={{ textAlign: "right", overflowWrap: "anywhere" }}>{cur.dest}</span>
          </div>
          <div className="dl"><span>Attempts</span><span className="num">{cur.attempts}</span></div>
          <div className="dl"><span>Next attempt</span><span>{cur.next}</span></div>
          <div className="stack" style={{ marginTop: 12, gap: 6 }}>
            <span className="lab">Last error</span>
            <span className="mono" style={{ fontSize: 12, overflowWrap: "anywhere" }}>{cur.error}</span>
          </div>
          <p className="sub" style={{ marginTop: 12, fontSize: 13 }}>{cur.note}</p>
        </aside>
      </div>
    </>
  );
}
