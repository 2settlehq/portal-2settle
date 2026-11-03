import type { Metadata } from "next";
import { CorridorsTable } from "./corridors-table";

export const metadata: Metadata = { title: "Corridors" };

export default function CorridorsPage() {
  return (
    <>
      <div>
        <h1>Corridors</h1>
        <p className="sub">Choose which routes your business can collect on. A payment can only use a corridor that is on.</p>
      </div>
      <CorridorsTable />
    </>
  );
}
