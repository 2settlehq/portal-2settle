import Link from "next/link";
import { naira } from "@/lib/format";
import { type Payment, STATUS_TONE, route } from "@/lib/payments";

export function PaymentsTable({ rows, empty = "No payments match." }: { rows: Payment[]; empty?: string }) {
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
                  <Link href={`/payments/${p.id}`}>{p.id}</Link>
                </td>
                <td>
                  <span className={`badge ${STATUS_TONE[p.status]}`}>{p.status}</span>
                </td>
                <td className="sub">{route(p)}</td>
                <td className="r num">{naira(p.amount)}</td>
                <td className="r sub">{p.createdAgo}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
