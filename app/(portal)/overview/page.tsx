import type { Metadata } from "next";
import Link from "next/link";
import { PaymentsTable } from "@/components/payments-table";
import { PAYMENTS } from "@/lib/payments";
import { VolumeCard } from "./volume-card";

export const metadata: Metadata = { title: "Overview" };

export default function OverviewPage() {
  return (
    <>
      <VolumeCard />
      <section className="stack">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <h2>Recent payments</h2>
          <Link href="/payments">View all</Link>
        </div>
        <PaymentsTable rows={PAYMENTS.slice(0, 5)} />
      </section>
    </>
  );
}
