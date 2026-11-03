import type { Metadata } from "next";
import { Suspense } from "react";
import { TableSkeleton } from "@/components/skeleton";
import { dateOnly } from "@/lib/engine/display";
import { getMe, listApiKeys } from "@/lib/engine/queries";
import { type KeyRow, ApiKeysManager } from "./api-keys-manager";

export const metadata: Metadata = { title: "API keys" };

export default function ApiKeysPage() {
  return (
    <Suspense
      fallback={
        <>
          <div className="head">
            <div>
              <h1>API keys</h1>
              <p className="sub">Each key has a secret your backend uses to sign requests.</p>
            </div>
          </div>
          <TableSkeleton rows={3} />
        </>
      }
    >
      <ApiKeys />
    </Suspense>
  );
}

function mask(key: string) {
  return key.length > 14 ? `${key.slice(0, 8)}…${key.slice(-4)}` : key;
}

async function ApiKeys() {
  const [me, keys] = await Promise.all([getMe(), listApiKeys()]);
  const rows: KeyRow[] = keys.map((k) => ({
    id: k.id,
    token: mask(k.api_key),
    active: k.active,
    created: dateOnly(k.created_at),
    revoked: k.revoked_at ? dateOnly(k.revoked_at) : null,
  }));
  return <ApiKeysManager rows={rows} verified={me.status === "active"} />;
}
