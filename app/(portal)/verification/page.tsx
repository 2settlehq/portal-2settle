import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CardSkeleton } from "@/components/skeleton";
import { getLatestKyb, getMe } from "@/lib/engine/queries";
import { VerificationFlow } from "./verification-flow";

export const metadata: Metadata = { title: "Verification" };

export default function VerificationPage() {
  return (
    <Suspense fallback={<CardSkeleton height={480} />}>
      <Verification />
    </Suspense>
  );
}

async function Verification() {
  const me = await getMe();

  if (me.status === "active") {
    return (
      <div className="stack" style={{ gap: 24 }}>
        <div className="head">
          <div>
            <h1>Business verification</h1>
            <p className="sub">Your business is verified.</p>
          </div>
          <span className="badge ok">Active</span>
        </div>
        <section className="card">
          <div className="step">
            <span className="tick ok" aria-hidden="true">✓</span>
            <div>
              <h2>Verified</h2>
              <p className="sub">API keys and corridors are unlocked.</p>
            </div>
          </div>
        </section>
        <div className="row">
          <Link className="btn pri" href="/corridors">Turn on corridors</Link>
          <Link className="btn" href="/api-keys">Create an API key</Link>
        </div>
      </div>
    );
  }

  const latest = await getLatestKyb();
  const status = latest?.status === "hold" || latest?.status === "rejected" ? latest.status : null;
  return <VerificationFlow latest={status} />;
}
