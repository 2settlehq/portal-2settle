import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CopyButton } from "@/components/copy-button";
import { CardSkeleton } from "@/components/skeleton";
import { EngineError } from "@/lib/engine/client";
import { type TimelineStep, crypto, dateTime, money, route, sessionStatus, shortId, timeline } from "@/lib/engine/display";
import { getSession, listSettlements } from "@/lib/engine/queries";
import type { SessionStatus } from "@/lib/engine/types";

export const metadata: Metadata = { title: "Payment" };

const NODE_ICON: Record<TimelineStep["state"], string | null> = {
  ok: "m5 12 5 5 9-10",
  bad: "M6 6l12 12M18 6 6 18",
  now: "M12 7v5l3 2",
  todo: null,
};

export default function PaymentDetailPage({ params }: PageProps<"/payments/[id]">) {
  return (
    <>
      <Link href="/payments">Back to payments</Link>
      <Suspense fallback={<CardSkeleton height={420} />}>
        {params.then(({ id }) => (
          <PaymentDetail id={id} />
        ))}
      </Suspense>
    </>
  );
}

async function PaymentDetail({ id }: { id: string }) {
  let payment;
  try {
    payment = await getSession(id);
  } catch (err) {
    // The engine answers 404 for unknown IDs and other tenants' sessions, 400 for malformed ones.
    if (err instanceof EngineError && (err.status === 404 || err.status === 400)) notFound();
    throw err;
  }
  const settlement = (await listSettlements()).find((s) => s.session_id === payment.id) ?? null;
  const status = sessionStatus(payment.status);

  const fiat = settlement ? Number(settlement.fiat_value) : null;
  const payable = settlement ? Number(settlement.tenant_payable_amount) : null;
  const fee = fiat !== null && payable !== null ? fiat - payable : null;
  const cryptoAmount = settlement ? Number(settlement.crypto_amount) : null;
  const rate = fiat !== null && cryptoAmount ? fiat / cryptoAmount : null;
  const deposit = payment.status === "pending" ? payment.deposit_instructions : undefined;

  return (
    <>
      <div className="head">
        <div className="stack" style={{ gap: 6 }}>
          <span className="lab">Payment</span>
          <h1 className="num">{money(payment.fiat_amount, payment.fiat_currency)}</h1>
        </div>
        <span className={`badge ${status.tone}`}>{status.label}</span>
      </div>

      <section className="kv">
        <div>
          <span className="lab">Route</span>
          <span>{route(payment)}</span>
        </div>
        <div>
          <span className="lab">Created</span>
          <span>{dateTime(payment.created_at)}</span>
        </div>
        <div>
          <span className="lab">Payment ID</span>
          <span className="secret" style={{ padding: "4px 4px 4px 10px" }}>
            <span className="mono" title={payment.id}>{shortId(payment.id)}…</span>
            <CopyButton value={payment.id} />
          </span>
        </div>
        <div>
          <span className="lab">Settlement</span>
          {settlement ? (
            <Link className="mono" href={`/settlements?id=${settlement.id}`} title={settlement.id}>{shortId(settlement.id)}</Link>
          ) : (
            <span className="sub">Not started</span>
          )}
        </div>
      </section>

      {deposit && (
        <section className="card stack">
          <h2>Waiting for the deposit</h2>
          <p className="sub">Your customer sends exactly this amount to this address.</p>
          <div className="field">
            Amount
            <span className="secret">
              <span className="mono">{crypto(deposit.amount, deposit.crypto_asset)}</span>
              <CopyButton value={deposit.amount} />
            </span>
          </div>
          <div className="field">
            Address on {deposit.crypto_network}
            <span className="secret">
              <span className="mono" style={{ overflowWrap: "anywhere" }}>{deposit.address}</span>
              <CopyButton value={deposit.address} />
            </span>
          </div>
          {deposit.address_tag && (
            <div className="field">
              Memo / tag
              <span className="secret">
                <span className="mono">{deposit.address_tag}</span>
                <CopyButton value={deposit.address_tag} />
              </span>
            </div>
          )}
          {deposit.expires_at && <span className="hint">Expires {dateTime(deposit.expires_at)}</span>}
        </section>
      )}

      <section className="stack">
        <span className="lab">Payment progress</span>
        <div className="dots">
          <div className="tl" role="list">
            {timeline(payment.status as SessionStatus).map((e) => {
              const icon = NODE_ICON[e.state];
              return (
                <div key={e.label} role="listitem">
                  <span className={`node ${e.state}`} aria-hidden="true">
                    {icon && (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d={icon} />
                      </svg>
                    )}
                  </span>
                  <span className="badge">{e.label}</span>
                  <span className="sub">{e.state === "ok" ? "Done" : e.state === "now" ? "In progress" : e.state === "bad" ? "Stopped" : "Next"}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <div className="grid2">
        <section className="card">
          <h2 style={{ marginBottom: 8 }}>Collected</h2>
          <div className="dl">
            <span>Crypto received</span>
            <span className="num">{settlement ? crypto(settlement.crypto_amount, settlement.crypto_asset) : "Nothing yet"}</span>
          </div>
          <div className="dl">
            <span>Network</span>
            <span>{payment.crypto_network}</span>
          </div>
          <div className="dl">
            <span>Rate</span>
            <span className="num">{rate ? `${money(rate, payment.fiat_currency, 2)} per ${payment.crypto_asset}` : "—"}</span>
          </div>
        </section>
        <section className="card">
          <h2 style={{ marginBottom: 8 }}>Settled</h2>
          {settlement && fiat !== null && payable !== null && fee !== null ? (
            <>
              <div className="dl">
                <span>Fiat value</span>
                <span className="num">{money(fiat, settlement.fiat_currency, 2)}</span>
              </div>
              {fee > 0 && (
                <div className="dl">
                  <span>2settle fee</span>
                  <span className="num">{money(-fee, settlement.fiat_currency, 2)}</span>
                </div>
              )}
              <div className="dl">
                <span style={{ color: "var(--fg)", fontWeight: 500 }}>Payable to you</span>
                <span className="num" style={{ fontWeight: 500 }}>{money(payable, settlement.fiat_currency, 2)}</span>
              </div>
            </>
          ) : (
            <p className="sub">Amounts appear here once the deposit is confirmed and a payout starts.</p>
          )}
        </section>
      </div>
    </>
  );
}
