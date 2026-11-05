"use client";

import { useSearchParams } from "next/navigation";

/** Confirms a create or delete after the redirect back to the list. */
export function CreatedBanner() {
  const params = useSearchParams();
  if (params.get("deleted") === "1") {
    return <p className="banner ok" role="status">Corridor deleted.</p>;
  }
  if (params.get("created") !== "1") return null;
  return (
    <p className="banner ok" role="status">
      Corridor created. If you left it off, switch it on when you&apos;re ready for businesses to use it.
    </p>
  );
}
