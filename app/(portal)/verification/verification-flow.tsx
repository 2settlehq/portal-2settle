"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { type KybState, submitKyb } from "@/lib/actions/kyb";
import { CacUpload } from "./cac-upload";

const IDLE: KybState = { status: "idle" };

const FROM_SERVER = {
  hold: { status: "hold" },
  rejected: { status: "rejected" },
} satisfies Record<string, KybState>;

/** `latest` is the tenant's last submission, read on the server. */
export function VerificationFlow({ latest }: { latest: "hold" | "rejected" | null }) {
  const [state, action, pending] = useActionState(submitKyb, IDLE);
  const [editing, setEditing] = useState<KybState | null>(null);
  // Before this visit's first submit, show where the last one stands.
  const shown: KybState = state.status === "idle" && latest ? FROM_SERVER[latest] : state;
  const result = shown !== editing && (shown.status === "hold" || shown.status === "rejected" || shown.status === "approved") ? shown : null;
  const resubmitting = editing?.status === "rejected";

  if (result) {
    const approved = result.status === "approved";
    const rejected = result.status === "rejected";
    return (
      <div className="stack" style={{ gap: 24 }}>
        <div className="head">
          <div>
            <h1>Business verification</h1>
            <p className="sub">Submitted for NGN.</p>
          </div>
          <span className={`badge ${approved ? "ok" : rejected ? "bad" : "warn"}`}>{approved ? "Approved" : rejected ? "Not approved" : "Under review"}</span>
        </div>
        <section className="card" aria-label="Review progress">
          <div className="step">
            <span className="tick ok" aria-hidden="true">✓</span>
            <div>
              <h2>Details submitted</h2>
              <p className="sub">We have everything we need for now.</p>
            </div>
          </div>
          <div className="step">
            <span className={`tick ${approved ? "ok" : "now"}`} aria-hidden="true">{approved ? "✓" : "2"}</span>
            <div>
              <h2>{rejected ? "Not approved" : "Review"}</h2>
              <p className="sub">
                {approved
                  ? "Approved straight away."
                  : rejected
                    ? "We could not verify these details against official records. Check your CAC number and certificate, TIN and director details, then submit again, or contact support."
                    : "We check your CAC registration, TIN and director BVN against official records, then a 2settle reviewer confirms. Your status updates here when the review finishes."}
              </p>
            </div>
          </div>
          <div className="step">
            <span className={`tick${approved ? " ok" : ""}`} aria-hidden="true">{approved ? "✓" : "3"}</span>
            <div>
              <h2>Active</h2>
              <p className="sub">API keys and corridors unlock.</p>
            </div>
          </div>
        </section>
        <div className="row">
          {approved ? (
            <Link className="btn pri" href="/overview">Go to your dashboard</Link>
          ) : (
            <Link className="btn pri" href="/onboarding">Back to setup</Link>
          )}
          {/* A held case can't be resubmitted; the engine refuses a second one. */}
          {rejected && (
            <button className="btn" type="button" onClick={() => setEditing(result)}>
              Fix and resubmit
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="stack" style={{ gap: 24 }}>
      <div>
        <h1>Verify your business</h1>
        <p className="sub">We review this before your business can go live. Fields depend on the currency you settle in.</p>
      </div>
      <div className="split">
        <form className="stack" style={{ gap: 16 }} action={action}>
          <section className="card stack">
            <h2>Settlement currency</h2>
            <label className="row" style={{ gap: 8 }}>
              <input type="checkbox" name="currency" value="NGN" defaultChecked /> NGN (Nigerian naira)
            </label>
          </section>

          <section className="card stack">
            <h2>Company</h2>
            <div className="grid2">
              <label className="field">
                CAC registration number
                <input className="input" name="cac_registration_number" placeholder="RC 1234567" required />
              </label>
              <label className="field">
                Tax ID (TIN)
                <input className="input" name="tin" placeholder="12345678-0001" required />
              </label>
            </div>
            <CacUpload />
            <label className="field">
              Proof of business address
              <input className="input" name="proof_of_business_address" placeholder="Reference to your utility bill or tenancy agreement" required />
            </label>
            <label className="field">
              What does your business do?
              <textarea className="input" name="business_description" placeholder="Describe your product and customers" required />
            </label>
            <label className="field">
              Expected transaction volume
              <select className="input" name="expected_transaction_volume" defaultValue="Under ₦10M per month">
                <option>Under ₦10M per month</option>
                <option>₦10M to ₦100M per month</option>
                <option>Over ₦100M per month</option>
              </select>
            </label>
          </section>

          <section className="card stack">
            <h2>Director</h2>
            <div className="grid2">
              <label className="field">
                Full name
                <input className="input" name="director_name" placeholder="As on BVN record" autoComplete="name" required />
              </label>
              <label className="field">
                BVN
                <input
                  className="input"
                  type="password"
                  name="director_bvn"
                  placeholder="11 digits"
                  inputMode="numeric"
                  pattern="\d{11}"
                  title="11 digits"
                  autoComplete="off"
                  required
                />
                <span className="hint">Used only for identity checks</span>
              </label>
            </div>
          </section>

          {resubmitting && state.status !== "error" && (
            <p className="banner warn" role="status">Your last submission could not be verified. Check each detail matches your CAC and tax records.</p>
          )}
          {state.status === "error" && <p className="banner bad" role="alert">{state.message}</p>}

          <div className="row">
            <button className="btn pri" type="submit" disabled={pending}>{pending ? "Submitting…" : "Submit for review"}</button>
            <Link className="btn" href="/onboarding">Back</Link>
          </div>
        </form>

        <aside className="card stack">
          <h2>What happens next</h2>
          <div className="step" style={{ padding: 0 }}>
            <span className="tick now">1</span>
            <p className="sub">You submit these details.</p>
          </div>
          <div className="step" style={{ border: 0, padding: 0 }}>
            <span className="tick">2</span>
            <p className="sub">We check your CAC number, TIN and director BVN against official records. A 2settle reviewer then confirms.</p>
          </div>
          <div className="step" style={{ border: 0, padding: 0 }}>
            <span className="tick">3</span>
            <p className="sub">Once approved you can create API keys and turn on corridors.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
