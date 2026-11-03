import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Balance" };

export default function BalancePage() {
  return (
    <>
      <div className="head">
        <div>
          <h1>Balance</h1>
          <p className="sub">What our ledger records as payable to your business.</p>
        </div>
        <label className="field" style={{ width: 140 }}>
          <span className="hint">Currency</span>
          <select className="input" defaultValue="NGN">
            <option value="NGN">NGN</option>
          </select>
        </label>
      </div>

      <section className="card stack">
        <span className="lab">Payable balance</span>
        <span className="big" style={{ fontSize: "clamp(30px, 9cqw, 48px)" }}>₦2,310,000.00</span>
        <span className="hint">Read from the ledger when this page loaded</span>
      </section>

      <div className="grid2">
        <section className="card stack">
          <h2>Your fee</h2>
          <span className="big">1.00%</span>
          <p className="sub">Deducted from each settlement. A corridor can have its own agreed rate.</p>
        </section>
        <section className="card stack">
          <h2>See what makes this up</h2>
          <p className="sub">Each settlement shows its fiat value, fee and payable amount.</p>
          <Link href="/settlements">View settlements</Link>
        </section>
      </div>
    </>
  );
}
