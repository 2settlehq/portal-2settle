import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CardSkeleton } from "@/components/skeleton";
import { engineAdmin } from "@/lib/engine/client";
import type { AdminCorridor, Paginated } from "@/lib/engine/types";
import { CorridorSwitch } from "./corridor-switch";
import { CreatedBanner } from "./created-banner";

export const metadata: Metadata = { title: "Corridors", robots: { index: false } };

export default function AdminCorridorsPage() {
  return (
    <div className="stack" style={{ gap: 24 }}>
      <div className="head">
        <div>
          <h1>Corridors</h1>
          <p className="sub">Routes from a crypto asset to a payout currency. Businesses can only opt in to corridors that are on.</p>
        </div>
        <Link className="btn pri" href="/admin/corridors/new">New corridor</Link>
      </div>
      <Suspense fallback={null}>
        <CreatedBanner />
      </Suspense>
      <Suspense fallback={<CardSkeleton height={320} />}>
        <CorridorList />
      </Suspense>
    </div>
  );
}

function limits(c: AdminCorridor) {
  const f = (v?: string) => (v ? Number(v).toLocaleString("en-NG") : null);
  const min = f(c.min_amount_fiat);
  const max = f(c.max_amount_fiat);
  if (min && max) return `${min} to ${max} ${c.fiat_currency}`;
  if (min) return `From ${min} ${c.fiat_currency}`;
  if (max) return `Up to ${max} ${c.fiat_currency}`;
  return "No limits";
}

async function CorridorList() {
  const page = await engineAdmin<Paginated<AdminCorridor>>("/corridors?limit=200");
  const corridors = page.items;

  if (corridors.length === 0) {
    return (
      <section className="card stack">
        <h2>No corridors yet</h2>
        <p className="sub">Create one to let businesses receive payments.</p>
      </section>
    );
  }

  return (
    <>
      <div className="tbox">
        <table style={{ minWidth: 860 }}>
          <thead>
            <tr>
              <th>Route</th>
              <th>Limits per payment</th>
              <th>Providers</th>
              <th>Payout fields</th>
              <th className="r">On</th>
              <th className="r">
                <span className="hint">Edit</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {corridors.map((c) => {
              // An engine older than GET /admin/providers doesn't send
              // providers at all: show them as unknown, not as missing.
              const known = Array.isArray(c.providers);
              const byType = (t: string) => (c.providers ?? []).filter((p) => p.type === t).map((p) => p.name);
              const collection = byType("collection");
              const settlement = byType("settlement");
              const broken = known && (collection.length === 0 || settlement.length === 0);
              const none = known ? <span className="badge bad">none</span> : <span className="sub">unknown</span>;
              return (
                <tr key={c.id}>
                  <td>
                    <Link href={`/admin/corridors/${c.id}`} style={{ fontWeight: 500 }}>
                      {c.crypto_asset} → {c.fiat_currency}
                    </Link>
                    <br />
                    <span className="hint">{c.crypto_network}</span>
                  </td>
                  <td className="sub num" data-l="Limits">{limits(c)}</td>
                  <td className="w" data-l="Providers">
                    <span className="hint">Collect:</span> {collection.join(", ") || none}
                    <br />
                    <span className="hint">Pay out:</span> {settlement.join(" → ") || none}
                    {byType("compliance").length > 0 && (
                      <>
                        <br />
                        <span className="hint">Screen:</span> {byType("compliance").join(", ")}
                      </>
                    )}
                  </td>
                  <td className="w" data-l="Payout fields">
                    {c.required_destination_fields?.length ? (
                      <span className="chips">
                        {c.required_destination_fields.map((f) => (
                          <span key={f} className="badge mono">{f}</span>
                        ))}
                      </span>
                    ) : (
                      <span className="sub">None</span>
                    )}
                  </td>
                  <td className="r">
                    <CorridorSwitch id={c.id} active={c.active} name={`${c.crypto_asset} on ${c.crypto_network} to ${c.fiat_currency}`} warn={broken} />
                  </td>
                  <td className="r">
                    <Link className="btn" href={`/admin/corridors/${c.id}`}>Edit</Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {page.total > corridors.length && <p className="hint">Showing the first {corridors.length} of {page.total}.</p>}
    </>
  );
}
