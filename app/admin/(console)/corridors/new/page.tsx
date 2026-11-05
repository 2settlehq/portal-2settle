import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CardSkeleton } from "@/components/skeleton";
import { EngineError, engineAdmin } from "@/lib/engine/client";
import type { AdminProviders } from "@/lib/engine/types";
import { CorridorForm } from "../corridor-form";

export const metadata: Metadata = { title: "New corridor", robots: { index: false } };

export default function NewCorridorPage() {
  return (
    <div className="stack" style={{ gap: 24 }}>
      <div className="head">
        <div>
          <h1>New corridor</h1>
          <p className="sub">A route from a crypto asset on one network to a payout currency. Asset, network and currency can&apos;t be changed later.</p>
        </div>
        <Link className="btn" href="/admin/corridors">Back to corridors</Link>
      </div>
      <Suspense fallback={<CardSkeleton height={520} />}>
        <Form />
      </Suspense>
    </div>
  );
}

async function Form() {
  let providers: AdminProviders;
  try {
    providers = await engineAdmin<AdminProviders>("/providers");
  } catch (err) {
    if (!(err instanceof EngineError)) throw err;
    console.error(`[engine] list providers: ${err.status} ${err.message}`);
    return (
      <section className="card stack" role="alert">
        <h2>Can&apos;t load the provider list</h2>
        <p className="sub">
          {err.status === 404
            ? "This engine is older than the corridor form. Restart payment-engine-v2 on the latest code, then reload."
            : "The payment engine didn't respond. Try again in a moment."}
        </p>
      </section>
    );
  }
  return <CorridorForm providers={providers} />;
}
