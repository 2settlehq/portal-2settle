import { requestTime } from "@/lib/engine/session";
import type { Metadata } from "next";
import { Suspense } from "react";
import { toPaymentRow } from "@/components/payments-table";
import { TableSkeleton } from "@/components/skeleton";
import { listSessions } from "@/lib/engine/queries";
import { PaymentsList } from "./payments-list";

export const metadata: Metadata = { title: "Payments" };

export default function PaymentsPage() {
  return (
    <>
      <div className="head">
        <div>
          <h1>Payments</h1>
          <p className="sub">Every crypto collection and where it stands.</p>
        </div>
        <a className="btn" href="#docs">Create with the API</a>
      </div>
      <Suspense fallback={<TableSkeleton rows={8} />}>
        <Payments />
      </Suspense>
    </>
  );
}

async function Payments() {
  const sessions = await listSessions();
  const now = await requestTime();
  return <PaymentsList rows={sessions.map((s) => toPaymentRow(s, now))} now={now} />;
}
