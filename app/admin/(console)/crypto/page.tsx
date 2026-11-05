import type { Metadata } from "next";
import { Suspense } from "react";
import { CardSkeleton } from "@/components/skeleton";
import { EngineError, engineAdmin } from "@/lib/engine/client";
import type { CryptoCatalog } from "@/lib/engine/types";
import { CatalogManager } from "./catalog-manager";

export const metadata: Metadata = { title: "Crypto", robots: { index: false } };

export default function AdminCryptoPage() {
  return (
    <div className="stack" style={{ gap: 24 }}>
      <div>
        <h1>Supported crypto</h1>
        <p className="sub">
          The networks and assets corridors can use. A new corridor can only pick an asset that&apos;s on, on a network that&apos;s on and that the asset is available on.
        </p>
      </div>
      <Suspense fallback={<CardSkeleton height={480} />}>
        <Catalog />
      </Suspense>
    </div>
  );
}

async function Catalog() {
  let catalog: CryptoCatalog;
  try {
    catalog = await engineAdmin<CryptoCatalog>("/crypto");
  } catch (err) {
    if (!(err instanceof EngineError)) throw err;
    console.error(`[engine] crypto catalog: ${err.status} ${err.message}`);
    return (
      <section className="card stack" role="alert">
        <h2>Can&apos;t load the crypto catalog</h2>
        <p className="sub">
          {err.status === 404
            ? "This engine is older than the crypto catalog. Restart payment-engine-v2 on the latest code (it applies the new migration on startup), then reload."
            : "The payment engine didn't respond. Try again in a moment."}
        </p>
      </section>
    );
  }
  return <CatalogManager catalog={catalog} />;
}
