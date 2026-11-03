import Link from "next/link";
import { type Tone } from "@/lib/format";
import { ago, money, route, sessionStatus, shortId } from "@/lib/engine/display";
import type { PaymentSession } from "@/lib/engine/types";

export type PaymentRow = {
  id: string;
  shortId: string;
  label: string;
  tone: Tone;
  stage: string;
  route: string;
  amount: string;
  when: string;
  createdAt: number;
  currency: string;
};

/** Flattens a session for display. `now` is the request time, so relative times are stable. */
export function toPaymentRow(s: PaymentSession, now: number): PaymentRow {
  const st = sessionStatus(s.status);
  return {
    id: s.id,
    shortId: shortId(s.id),
    label: st.label,
    tone: st.tone,
    stage: st.stage,
    route: route(s),
    amount: money(s.fiat_amount, s.fiat_currency),
    when: ago(s.created_at, now),
    createdAt: new Date(s.created_at).getTime(),
    currency: s.fiat_currency,
  };
}

export function PaymentsTable({ rows, empty = "No payments match." }: { rows: PaymentRow[]; empty?: string }) {
  return (
    <div className="tbox">
      <table>
        <thead>
          <tr>
            <th>Payment</th>
            <th>Status</th>
            <th>Route</th>
            <th className="r">Amount</th>
            <th className="r">Created</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td className="empty" colSpan={5}>{empty}</td>
            </tr>
          ) : (
            rows.map((p) => (
              <tr key={p.id}>
                <td className="mono">
                  <Link href={`/payments/${p.id}`} title={p.id}>{p.shortId}</Link>
                </td>
                <td>
                  <span className={`badge ${p.tone}`}>{p.label}</span>
                </td>
                <td className="sub">{p.route}</td>
                <td className="r num">{p.amount}</td>
                <td className="r sub">{p.when}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
