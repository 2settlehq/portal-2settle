import type { Metadata } from "next";
import { Suspense } from "react";
import { CardSkeleton } from "@/components/skeleton";
import { EngineError, engineAdmin } from "@/lib/engine/client";
import type { AdminKybCase, AdminTenant } from "@/lib/engine/types";
import { isCacImage } from "@/lib/cac-certificate";
import { CertificateImage } from "./certificate-image";
import { ReviewActions } from "./review-actions";

export const metadata: Metadata = { title: "KYB review", robots: { index: false } };

export default function AdminVerificationPage() {
  return (
    <div className="stack" style={{ gap: 24 }}>
      <div>
        <h1>Business verification</h1>
        <p className="sub">Submissions waiting for a decision, oldest first. Approving activates the business straight away.</p>
      </div>
      <Suspense fallback={<CardSkeleton height={320} />}>
        <Queue />
      </Suspense>
    </div>
  );
}

const FIELD_LABELS: Record<string, string> = {
  cac_registration_number: "CAC registration number",
  tin: "Tax ID (TIN)",
  director_name: "Director",
  director_bvn: "Director BVN",
  proof_of_business_address: "Proof of address",
  business_description: "What the business does",
  expected_transaction_volume: "Expected volume",
};

const MONO_FIELDS = new Set(["cac_registration_number", "tin", "director_bvn"]);

async function Queue() {
  const holds = (await engineAdmin<AdminKybCase[] | null>("/compliance/holds?case_type=kyb")) ?? [];
  if (holds.length === 0) {
    return (
      <section className="card">
        <h2>Nothing to review</h2>
        <p className="sub">New submissions show up here.</p>
      </section>
    );
  }

  const tenants = await Promise.all(holds.map((c) => tenantOf(c.ReferenceID)));

  return (
    <div className="stack" style={{ gap: 16 }}>
      {holds.map((c, i) => (
        <CaseCard key={c.ID} kase={c} tenant={tenants[i]} />
      ))}
    </div>
  );
}

async function tenantOf(id: string): Promise<AdminTenant | null> {
  try {
    return await engineAdmin<AdminTenant>(`/tenants/${encodeURIComponent(id)}`);
  } catch (err) {
    if (err instanceof EngineError) return null;
    throw err;
  }
}

function CaseCard({ kase, tenant }: { kase: AdminKybCase; tenant: AdminTenant | null }) {
  const data = kase.SubmittedData ?? {};
  const findings = kase.DecisionReason?.trim() || null;
  const automated = kase.ProviderName && kase.ProviderName !== "manual";
  const headline = findings?.split("\n")[0] ?? "";
  const tone = /failed|errored/.test(headline) ? "bad" : /all checks passed/.test(headline) ? "ok" : "warn";
  const verdict = !automated
    ? "Not checked automatically"
    : tone === "bad"
      ? `${kase.ProviderName} failed: verify manually`
      : tone === "ok"
        ? `${kase.ProviderName} passed`
        : `${kase.ProviderName}: needs a closer look`;

  return (
    <section className="card stack" aria-label={`Case for ${tenant?.name ?? kase.ReferenceID}`}>
      <div className="head">
        <div>
          <h2>{tenant?.name ?? "Unknown business"}</h2>
          <p className="sub">
            Submitted {formatTime(kase.CreatedAt)} · {(kase.DeclaredCurrencies ?? []).join(", ") || "no currency"} ·{" "}
            <span className="mono">{kase.ReferenceID}</span>
          </p>
        </div>
        <span className={`badge ${automated ? tone : "warn"}`}>{verdict}</span>
      </div>

      <div>
        {Object.entries(FIELD_LABELS).map(([key, label]) => (
          <div className="dl" key={key}>
            <span>{label}</span>
            <span className={MONO_FIELDS.has(key) ? "mono" : undefined} style={{ textAlign: "right", overflowWrap: "anywhere" }}>
              {typeof data[key] === "string" && data[key] ? String(data[key]) : "—"}
            </span>
          </div>
        ))}
      </div>

      <div className="stack" style={{ gap: 8 }}>
        <span className="lab">CAC certificate</span>
        {isCacImage(data.cac_certificate) ? (
          <CertificateImage src={data.cac_certificate} businessName={tenant?.name ?? "this business"} />
        ) : (
          <p className="sub">Not uploaded. This business submitted before certificate uploads were required.</p>
        )}
      </div>

      <div className={`banner ${automated ? tone : "warn"}`} role="note" style={{ whiteSpace: "pre-wrap", display: "block" }}>
        {findings ?? "Youverify is not enabled on this engine, so nothing was checked. Verify CAC, TIN and BVN yourself before approving."}
      </div>

      <ReviewActions caseId={kase.ID} businessName={tenant?.name ?? "this business"} manual={!automated ? "not-run" : tone === "bad" ? "failed" : null} />
    </section>
  );
}

function formatTime(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-NG", { timeZone: "Africa/Lagos", dateStyle: "medium", timeStyle: "short" });
}
