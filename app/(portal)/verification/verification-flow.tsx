"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { type KybState, submitKyb } from "@/lib/actions/kyb";

const IDLE: KybState = { status: "idle" };

export function VerificationFlow() {
  const [state, action, pending] = useActionState(submitKyb, IDLE);
  const [editing, setEditing] = useState<KybState | null>(null);
  const result = state !== editing && (state.status === "hold" || state.status === "rejected" || state.status === "approved") ? state : null;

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
                    ? (result.reason ?? "We could not approve these details. Check them and submit again, or contact support.")
                    : "Your status updates here when the review finishes."}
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
          {!approved && (
            <button className="btn" type="button" onClick={() => setEditing(state)}>
              {rejected ? "Fix and resubmit" : "Back to form"}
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
            <p className="sub">We screen them. Some submissions are approved at once, others go to manual review.</p>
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
