import { requestTime } from "@/lib/engine/session";
import type { Metadata } from "next";
import { Suspense } from "react";
import { TableSkeleton } from "@/components/skeleton";
import { ago, crypto, money, settlementStatus, shortId } from "@/lib/engine/display";
import { listSettlements } from "@/lib/engine/queries";
import { type SettlementRow, SettlementsView } from "./settlements-view";

export const metadata: Metadata = { title: "Settlements" };

export default function SettlementsPage() {
  return (
    <>
      <div>
        <h1>Settlements</h1>
        <p className="sub">Payouts from your confirmed deposits. Select one for its breakdown.</p>
      </div>
      <Suspense fallback={<TableSkeleton rows={6} />}>
        <Settlements />
      </Suspense>
    </>
  );
}

async function Settlements() {
  const settlements = await listSettlements();
  const now = await requestTime();
  const rows: SettlementRow[] = settlements.map((s) => {
    const st = settlementStatus(s.status);
    const fee = Number(s.fiat_value) - Number(s.tenant_payable_amount);
    return {
      id: s.id,
      shortId: shortId(s.id),
      paymentId: s.session_id,
      paymentShortId: shortId(s.session_id),
      label: st.label,
      tone: st.tone,
      note: s.ops_paged && s.status !== "settled" ? `${st.note} Our operations team has been notified.` : st.note,
      failed: s.status === "settlement_failed",
      crypto: crypto(s.crypto_amount, s.crypto_asset),
      fiat: money(s.fiat_value, s.fiat_currency, 2),
      fee: Number.isFinite(fee) ? money(fee, s.fiat_currency, 2) : "—",
      payable: money(s.tenant_payable_amount, s.fiat_currency, 2),
      attempts: s.attempt_count,
      when: ago(s.created_at, now),
    };
  });
  return <SettlementsView rows={rows} />;
}
