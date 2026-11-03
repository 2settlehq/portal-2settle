import type { Metadata } from "next";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { VerifyLink } from "./verify-link";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function VerifyPage() {
  return (
    <div className="app" style={{ alignItems: "center", justifyContent: "center", padding: "32px 16px" }}>
      <main style={{ width: "100%", maxWidth: 400, display: "flex", flexDirection: "column", gap: 20 }}>
        <div className="brand" style={{ justifyContent: "center" }}>
          <Logo height={64} priority />
        </div>
        <Suspense fallback={<section className="card" style={{ minHeight: 160 }} aria-busy="true" />}>
          <VerifyLink />
        </Suspense>
      </main>
    </div>
  );
}
