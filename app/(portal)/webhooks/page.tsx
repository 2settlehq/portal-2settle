import { requestTime } from "@/lib/engine/session";
import type { Metadata } from "next";
import { Suspense } from "react";
import { CardSkeleton, TableSkeleton } from "@/components/skeleton";
import { ago, dateTime, deliveryStatus } from "@/lib/engine/display";
import { getMe, listDeliveries } from "@/lib/engine/queries";
import { type DeliveryRow, Deliveries } from "./deliveries";
import { EndpointForm } from "./endpoint-form";

export const metadata: Metadata = { title: "Webhooks" };

/** Event types the engine emits (payment-engine-v2 internal/notification callers). */
const EVENTS = [
  "session.created",
  "session.deposit_detected",
  "session.deposit_confirmed",
  "session.sla_breached",
  "settlement.dispatched",
  "settlement.awaiting_manual_payout",
  "settlement.completed",
  "settlement.failed",
  "settlement.reversed",
];

export default function WebhooksPage() {
  return (
    <>
      <div>
        <h1>Webhooks</h1>
        <p className="sub">Signed updates sent to your backend as payments and payouts move.</p>
      </div>

      <div className="grid2">
        <Suspense fallback={<CardSkeleton height={190} />}>
          <Endpoint />
        </Suspense>
        <section className="card stack">
          <h2>Events we send</h2>
          <div className="chips">
            {EVENTS.map((e) => (
              <span key={e} className="badge mono">{e}</span>
            ))}
          </div>
          <p className="sub" style={{ fontSize: 13 }}>Failed and reversed payouts also go to your email.</p>
        </section>
      </div>

      <h2>Deliveries</h2>
      <Suspense fallback={<TableSkeleton rows={5} />}>
        <DeliveryLog />
      </Suspense>
    </>
  );
}

async function Endpoint() {
  const me = await getMe();
  return <EndpointForm saved={me.webhook_url ?? ""} />;
}

async function DeliveryLog() {
  const deliveries = await listDeliveries();
  const now = await requestTime();
  const rows: DeliveryRow[] = deliveries.map((d) => {
    const st = deliveryStatus(d.status, d.attempt_count);
    return {
      id: d.id,
      event: d.event_type,
      channel: d.channel.charAt(0).toUpperCase() + d.channel.slice(1),
      label: st.label,
      tone: st.tone,
      group: st.group,
      attempts: d.attempt_count,
      when: ago(d.created_at, now),
      dest: d.destination,
      next: d.status === "pending_dispatch" ? `${ago(d.next_attempt_at, now)} (${dateTime(d.next_attempt_at)})` : "—",
      error: d.last_error || "None",
      note:
        d.status === "delivered"
          ? "Delivered. Nothing for you to do."
          : d.status === "dead_letter"
            ? "We stopped retrying. Fix your endpoint, then check the payout on Settlements for its current state."
            : "We will try again automatically.",
    };
  });
  return <Deliveries rows={rows} />;
}
