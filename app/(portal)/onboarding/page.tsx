import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { CardSkeleton } from "@/components/skeleton";
import { isEnvConfigured } from "@/lib/engine/config";
import { getMe } from "@/lib/engine/queries";
import { OpenSandboxButton } from "./open-sandbox-button";

export const metadata: Metadata = { title: "Welcome" };

export default function OnboardingPage() {
  return (
    <Suspense fallback={<CardSkeleton height={360} />}>
      <Onboarding />
    </Suspense>
  );
}

async function Onboarding() {
  const me = await getMe();
  if (me.status === "active") redirect("/overview");
  const hasWebhook = Boolean(me.webhook_url);

  return (
    <>
      <div>
        <h1>Welcome, {me.name}</h1>
        <p className="sub">Four steps to your first live payment.</p>
      </div>

      {me.status === "suspended" && (
        <div className="banner bad" role="alert">
          <span>This account is suspended. Contact support to restore access.</span>
        </div>
      )}

      <div className="split">
        <section className="card" aria-label="Setup steps">
          <div className="step">
            <span className="tick now">1</span>
            <div style={{ flex: 1 }}>
              <h2>Verify your business</h2>
              <p className="sub">Unlocks API keys and corridors. Have your CAC number, TIN and director BVN ready.</p>
            </div>
            <Link className="btn pri" href="/verification">Start</Link>
          </div>
          <div className="step">
            <span className={`tick${hasWebhook ? " ok" : ""}`} aria-label={hasWebhook ? "Done" : undefined}>{hasWebhook ? "✓" : "2"}</span>
            <div style={{ flex: 1 }}>
              <h2>Add a webhook</h2>
              <p className="sub">
                {hasWebhook ? <>Sending updates to <span className="mono">{me.webhook_url}</span>.</> : "Get payment and payout updates in your app. You can do this now."}
              </p>
            </div>
            <Link className="btn" href="/webhooks">{hasWebhook ? "Edit" : "Add"}</Link>
          </div>
          <div className="step">
            <span className="tick">3</span>
            <div style={{ flex: 1 }}>
              <h2>Turn on a corridor</h2>
              <p className="sub">Choose the routes you collect on. Available after verification.</p>
            </div>
            <span className="badge">Locked</span>
          </div>
          <div className="step">
            <span className="tick">4</span>
            <div style={{ flex: 1 }}>
              <h2>Create an API key</h2>
              <p className="sub">Start creating payments from your backend. Available after verification.</p>
            </div>
            <span className="badge">Locked</span>
          </div>
        </section>

        <aside className="card stack">
          <h2>Build while you wait</h2>
          <p className="sub">
            Sandbox has its own account and simulated deposits and payouts. Test your whole integration before you are verified.
          </p>
          <OpenSandboxButton available={isEnvConfigured("sandbox")} />
          <a href="#docs">Read the API docs</a>
        </aside>
      </div>

      <section className="stack">
        <h2>Recent payments</h2>
        <div className="card" style={{ textAlign: "center", padding: "48px 20px" }}>
          <p style={{ fontWeight: 500 }}>No payments yet</p>
          <p className="sub">Payments appear here once your backend creates them with an API key.</p>
        </div>
      </section>
    </>
  );
}
