import type { Metadata } from "next";
import { Suspense } from "react";
import { TableSkeleton } from "@/components/skeleton";
import { money } from "@/lib/engine/display";
import { getMe, listCorridors } from "@/lib/engine/queries";
import { type CorridorRow, CorridorsTable } from "./corridors-table";

export const metadata: Metadata = { title: "Corridors" };

export default function CorridorsPage() {
  return (
    <>
      <div>
        <h1>Corridors</h1>
        <p className="sub">Choose which routes your business can collect on. A payment can only use a corridor that is on.</p>
      </div>
      <Suspense fallback={<TableSkeleton rows={4} />}>
        <Corridors />
      </Suspense>
    </>
  );
}

function limits(min: string | undefined, max: string | undefined, currency: string) {
  if (min && max) return `${money(min, currency)} to ${money(max, currency)}`;
  if (min) return `From ${money(min, currency)}`;
  if (max) return `Up to ${money(max, currency)}`;
  return "No limit";
}

async function Corridors() {
  const [me, corridors] = await Promise.all([getMe(), listCorridors()]);
  const verified = me.status === "active";

  const rows: CorridorRow[] = corridors.map((c) => ({
    id: c.id,
    asset: c.crypto_asset,
    network: c.crypto_network,
    fiat: c.fiat_currency,
    limits: limits(c.min_amount_fiat, c.max_amount_fiat, c.fiat_currency),
    fields: c.required_destination_fields ?? [],
    on: c.entitled && !c.disabled_by_admin,
    // Admin-disabled corridors can't be changed. Unverified tenants can't
    // enable anything, but can still turn a corridor off.
    lock: c.disabled_by_admin
      ? { label: "Unavailable", why: "Turned off by 2settle. Contact support." }
      : !verified && !c.entitled
        ? { label: "Needs verification", why: "Verify your business to turn this on." }
        : null,
  }));

  return <CorridorsTable rows={rows} />;
}
