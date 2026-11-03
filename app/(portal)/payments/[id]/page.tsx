import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyButton } from "@/components/copy-button";
import { naira, units } from "@/lib/format";
import { DEMO_RATE, type EventState, FEE_RATE, PAYMENTS, STATUS_TONE, getPayment, route } from "@/lib/payments";

export function generateStaticParams() {
  return PAYMENTS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/payments/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: `Payment ${id}` };
}

const NODE_ICON: Record<EventState, string | null> = {
  ok: "m5 12 5 5 9-10",
  bad: "M6 6l12 12M18 6 6 18",
  now: "M12 7v5l3 2",
  todo: null,
};

export default async function PaymentDetailPage({ params }: PageProps<"/payments/[id]">) {
  const { id } = await params;
  const payment = getPayment(id);
  if (!payment) notFound();

  const fiat = payment.received !== null ? payment.received * DEMO_RATE : null;
  const fee = fiat !== null ? fiat * FEE_RATE : null;

  return (
    <>
      <Link href="/payments">Back to payments</Link>

      <div className="head">
        <div className="stack" style={{ gap: 6 }}>
          <span className="lab">Payment</span>
          <h1 className="num">{naira(payment.amount)}</h1>
        </div>
        <span className={`badge ${STATUS_TONE[payment.status]}`}>{payment.status}</span>
      </div>

      <section className="kv">
        <div>
          <span className="lab">Route</span>
          <span>{route(payment)}</span>
        </div>
        <div>
          <span className="lab">Created</span>
          <span>{payment.createdAt}</span>
        </div>
        <div>
          <span className="lab">Payment ID</span>
          <span className="secret" style={{ padding: "4px 4px 4px 10px" }}>
            <span className="mono" title={payment.fullId}>{payment.fullId.slice(0, 13)}…</span>
            <CopyButton value={payment.fullId} />
          </span>
        </div>
        <div>
          <span className="lab">Settlement</span>
          {payment.settlementId ? (
            <Link className="mono" href={`/settlements?id=${payment.settlementId}`}>{payment.settlementId}</Link>
          ) : (
            <span className="sub">Not started</span>
          )}
        </div>
      </section>

      <section className="stack">
        <span className="lab">Payment events</span>
        <div className="dots">
          <div className="tl" role="list">
            {payment.events.map((e) => {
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
                  <span className="num">{e.at ?? (e.state === "now" ? "Waiting" : "—")}</span>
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
            <span className="num">{payment.received !== null ? `${units(payment.received)} ${payment.asset}` : "Nothing yet"}</span>
          </div>
          <div className="dl">
            <span>Network</span>
            <span>{payment.network}</span>
          </div>
          <div className="dl">
            <span>Rate</span>
            <span className="num">
              {naira(DEMO_RATE, 2)} per {payment.asset}
            </span>
          </div>
        </section>
        <section className="card">
          <h2 style={{ marginBottom: 8 }}>Settled</h2>
          {fiat !== null && fee !== null ? (
            <>
              <div className="dl">
                <span>Fiat value</span>
                <span className="num">{naira(fiat, 2)}</span>
              </div>
              <div className="dl">
                <span>2settle fee ({(FEE_RATE * 100).toFixed(2)}%)</span>
                <span className="num">{naira(-fee, 2)}</span>
              </div>
              <div className="dl">
                <span style={{ color: "var(--fg)", fontWeight: 500 }}>Payable to you</span>
                <span className="num" style={{ fontWeight: 500 }}>{naira(fiat - fee, 2)}</span>
              </div>
            </>
          ) : (
            <p className="sub">Amounts appear here once a deposit is received.</p>
          )}
        </section>
      </div>
    </>
  );
}
