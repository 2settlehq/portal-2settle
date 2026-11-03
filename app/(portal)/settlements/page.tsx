import type { Metadata } from "next";
import { Suspense } from "react";
import { SettlementsFromUrl, SettlementsView } from "./settlements-view";

export const metadata: Metadata = { title: "Settlements" };

export default function SettlementsPage() {
  return (
    <>
      <div>
        <h1>Settlements</h1>
        <p className="sub">Payouts from your confirmed deposits. Select one for its breakdown.</p>
      </div>
      {/* ?id= preselects a settlement; the static shell shows the default selection. */}
      <Suspense fallback={<SettlementsView />}>
        <SettlementsFromUrl />
      </Suspense>
    </>
  );
}
