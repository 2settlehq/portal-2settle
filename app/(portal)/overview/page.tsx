import { requestTime } from "@/lib/engine/session";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PaymentsTable, toPaymentRow } from "@/components/payments-table";
import { CardSkeleton, TableSkeleton } from "@/components/skeleton";
import { EngineError } from "@/lib/engine/client";
import { buildOverview } from "@/lib/engine/overview";
import { getBalance, getMe, listDeliveries, listSessions, listSettlements } from "@/lib/engine/queries";
import { RangeTabs, VolumeCard } from "./volume-card";

export const metadata: Metadata = { title: "Overview" };

export default function OverviewPage() {
  return (
    <Suspense
      fallback={
        <>
          <div className="head">
            <div>
              <h1>Overview</h1>
              <p className="sub">Your payments and payouts at a glance.</p>
            </div>
            <RangeTabs range={14} />
          </div>
          <CardSkeleton height={330} />
          <TableSkeleton />
        </>
      }
    >
      <Overview />
    </Suspense>
  );
}

async function Overview() {
  const me = await getMe();
  if (me.status !== "active") redirect("/onboarding");

  const [sessions, settlements, deliveries] = await Promise.all([listSessions(), listSettlements(), listDeliveries()]);
  const now = await requestTime();
  const data = buildOverview(sessions, settlements, now);
  let balance: { amount: number; currency: string } | null = null;
  try {
    const b = await getBalance(data.currency);
    balance = { amount: Number(b.tenant_payable) || 0, currency: data.currency };
  } catch (err) {
    // A missing balance shouldn't take down the overview; auth redirects still apply.
    if (!(err instanceof EngineError)) throw err;
  }

  const failedPayout = settlements.find((s) => s.status === "settlement_failed");
  const failedPayouts = settlements.filter((s) => s.status === "settlement_failed").length;
  const deadDelivery = deliveries.find((d) => d.status === "dead_letter");
  const deadDeliveries = deliveries.filter((d) => d.status === "dead_letter").length;

  const alerts = [
    failedPayouts && `${failedPayouts} payout${failedPayouts > 1 ? "s" : ""} failed`,
    deadDeliveries && `${deadDeliveries} webhook${deadDeliveries > 1 ? "s" : ""} could not be delivered`,
  ].filter(Boolean);

  return (
    <>
      <VolumeCard data={data} balance={balance} />

      {alerts.length > 0 && (
        <div className="banner bad" role="status">
          <span>{alerts.join(" and ")}.</span>
          <span className="row">
            {failedPayout && <Link href={`/settlements?id=${failedPayout.id}`}>View payout</Link>}
            {deadDelivery && <Link href={`/webhooks?id=${deadDelivery.id}`}>View delivery</Link>}
          </span>
        </div>
      )}

      <section className="stack">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <h2>Recent payments</h2>
          <Link href="/payments">View all</Link>
        </div>
        <PaymentsTable
          rows={sessions.slice(0, 5).map((s) => toPaymentRow(s, now))}
          empty="No payments yet. Payments appear here once your backend creates them with an API key."
        />
      </section>
    </>
  );
}
