import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CardSkeleton } from "@/components/skeleton";
import { EngineError, engineAdmin } from "@/lib/engine/client";
import type { AdminCorridor, AdminProviders, CryptoCatalog, PayoutCurrency } from "@/lib/engine/types";
import { CorridorForm } from "../corridor-form";
import { DeleteCorridor } from "./delete-corridor";

export const metadata: Metadata = { title: "Edit corridor", robots: { index: false } };

export default function EditCorridorPage({ params }: PageProps<"/admin/corridors/[id]">) {
  return (
    <div className="stack" style={{ gap: 24 }}>
      <Link href="/admin/corridors">Back to corridors</Link>
      <Suspense fallback={<CardSkeleton height={640} />}>
        {params.then(({ id }) => (
          <EditCorridor id={id} />
        ))}
      </Suspense>
    </div>
  );
}

async function EditCorridor({ id }: { id: string }) {
  let corridor: AdminCorridor;
  let providers: AdminProviders;
  try {
    [corridor, providers] = await Promise.all([
      engineAdmin<AdminCorridor>(`/corridors/${encodeURIComponent(id)}`),
      engineAdmin<AdminProviders>("/providers"),
    ]);
  } catch (err) {
    if (!(err instanceof EngineError)) throw err;
    // 404 for an unknown id, 400 for a malformed one.
    if (err.status === 404 || err.status === 400) notFound();
    console.error(`[engine] load corridor ${id}: ${err.status} ${err.message}`);
    return (
      <section className="card stack" role="alert">
        <h2>Can&apos;t load this corridor</h2>
        <p className="sub">The payment engine didn&apos;t respond as expected. Try again in a moment.</p>
      </section>
    );
  }

  // The network dropdown's options. Without the catalog the form still
  // renders, with the network locked to its current value.
  let catalog: CryptoCatalog | undefined;
  try {
    catalog = await engineAdmin<CryptoCatalog>("/crypto");
  } catch (err) {
    if (!(err instanceof EngineError)) throw err;
    console.error(`[engine] crypto catalog for corridor ${id}: ${err.status} ${err.message}`);
  }

  let currencies: PayoutCurrency[] | undefined;
  try {
    currencies = (await engineAdmin<PayoutCurrency[] | null>("/payout-currencies")) ?? [];
  } catch (err) {
    if (!(err instanceof EngineError)) throw err;
    console.error(`[engine] payout currencies for corridor ${id}: ${err.status} ${err.message}`);
  }

  const name = `${corridor.crypto_asset} on ${corridor.crypto_network} to ${corridor.fiat_currency}`;
  return (
    <>
      <div className="head">
        <div>
          <h1>
            {corridor.crypto_asset} → {corridor.fiat_currency}
          </h1>
          <p className="sub">
            {corridor.crypto_network} · <span className="mono">{corridor.id}</span>
          </p>
        </div>
        <span className={`badge ${corridor.active ? "ok" : ""}`}>{corridor.active ? "On" : "Off"}</span>
      </div>
      <CorridorForm providers={providers} corridor={corridor} catalog={catalog} currencies={currencies} />
      <DeleteCorridor id={corridor.id} name={name} />
    </>
  );
}
