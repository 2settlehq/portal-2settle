import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CardSkeleton } from "@/components/skeleton";
import { money } from "@/lib/engine/display";
import { getBalance, listCorridors, listSettlements } from "@/lib/engine/queries";
import { CurrencySelect } from "./currency-select";

export const metadata: Metadata = { title: "Balance" };

export default function BalancePage({ searchParams }: PageProps<"/balance">) {
  return (
    <Suspense
      fallback={
        <>
          <div>
            <h1>Balance</h1>
            <p className="sub">What our ledger records as payable to your business.</p>
          </div>
          <CardSkeleton height={150} />
        </>
      }
    >
      {searchParams.then((sp) => (
        <Balance requested={typeof sp.currency === "string" ? sp.currency : undefined} />
      ))}
    </Suspense>
  );
}

async function Balance({ requested }: { requested?: string }) {
  const [corridors, settlements] = await Promise.all([listCorridors(), listSettlements()]);
  const currencies = [...new Set([...corridors.map((c) => c.fiat_currency), ...settlements.map((s) => s.fiat_currency)])].sort();
  if (currencies.length === 0) currencies.push("NGN");
  const currency = requested && currencies.includes(requested) ? requested : currencies.includes("NGN") ? "NGN" : currencies[0];

  const balance = await getBalance(currency);
  const settled = settlements.filter((s) => s.fiat_currency === currency && s.status === "settled");
  const paidOut = settled.reduce((sum, s) => sum + (Number(s.tenant_payable_amount) || 0), 0);

  return (
    <>
      <div className="head">
        <div>
          <h1>Balance</h1>
          <p className="sub">What our ledger records as payable to your business.</p>
        </div>
        <CurrencySelect currencies={currencies} value={currency} />
      </div>

      <section className="card stack">
        <span className="lab">Payable balance</span>
        <span className="big" style={{ fontSize: "clamp(30px, 9cqw, 48px)" }}>{money(balance.tenant_payable, currency, 2)}</span>
        <span className="hint">Read from the ledger when this page loaded</span>
      </section>

      <div className="grid2">
        <section className="card stack">
          <h2>Settled to you</h2>
          <span className="big">{money(paidOut, currency, 2)}</span>
          <p className="sub">
            Across {settled.length} completed payout{settled.length === 1 ? "" : "s"} in {currency}.
          </p>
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
