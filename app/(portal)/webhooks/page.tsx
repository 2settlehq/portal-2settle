import type { Metadata } from "next";
import { Suspense } from "react";
import { Deliveries, DeliveriesFromUrl } from "./deliveries";
import { EndpointForm } from "./endpoint-form";

export const metadata: Metadata = { title: "Webhooks" };

const EVENTS = [
  "session.created",
  "session.deposit_detected",
  "session.deposit_confirmed",
  "settlement.dispatched",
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
        <EndpointForm />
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
      {/* ?id= preselects a delivery; the static shell shows the default selection. */}
      <Suspense fallback={<Deliveries />}>
        <DeliveriesFromUrl />
      </Suspense>
    </>
  );
}
