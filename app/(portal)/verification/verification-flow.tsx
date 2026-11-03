"use client";

import Link from "next/link";
import { useState } from "react";

export function VerificationFlow() {
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <div className="stack" style={{ gap: 24 }}>
        <div className="head">
          <div>
            <h1>Business verification</h1>
            <p className="sub">Submitted for NGN.</p>
          </div>
          <span className="badge warn">Under review</span>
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
            <span className="tick now">2</span>
            <div>
              <h2>Under review</h2>
              <p className="sub">Your status updates here when the review finishes.</p>
            </div>
          </div>
          <div className="step">
            <span className="tick">3</span>
            <div>
              <h2>Active</h2>
              <p className="sub">API keys and corridors unlock.</p>
            </div>
          </div>
        </section>
        <div className="row">
          <Link className="btn pri" href="/overview">See the active dashboard</Link>
          <button className="btn" type="button" onClick={() => setSubmitted(false)}>Back to form</button>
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
        <form
          className="stack"
          style={{ gap: 16 }}
          onSubmit={(e) => {
            e.preventDefault();
            setSubmitted(true);
            window.scrollTo({ top: 0 });
          }}
        >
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
                <input className="input" name="cac" placeholder="RC 1234567" />
              </label>
              <label className="field">
                Tax ID (TIN)
                <input className="input" name="tin" placeholder="12345678-0001" />
              </label>
            </div>
            <label className="field">
              Proof of business address
              <input className="input" name="address" placeholder="Reference to your utility bill or tenancy agreement" />
            </label>
            <label className="field">
              What does your business do?
              <textarea className="input" name="about" placeholder="Describe your product and customers" />
            </label>
            <label className="field">
              Expected transaction volume
              <select className="input" name="volume" defaultValue="lt10">
                <option value="lt10">Under ₦10M per month</option>
                <option value="10to100">₦10M to ₦100M per month</option>
                <option value="gt100">Over ₦100M per month</option>
              </select>
            </label>
          </section>

          <section className="card stack">
            <h2>Director</h2>
            <div className="grid2">
              <label className="field">
                Full name
                <input className="input" name="director" placeholder="As on BVN record" autoComplete="name" />
              </label>
              <label className="field">
                BVN
                <input
                  className="input"
                  type="password"
                  name="bvn"
                  placeholder="11 digits"
                  inputMode="numeric"
                  pattern="\d{11}"
                  title="11 digits"
                  autoComplete="off"
                />
                <span className="hint">Used only for identity checks</span>
              </label>
            </div>
          </section>

          <div className="row">
            <button className="btn pri" type="submit">Submit for review</button>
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
