"use client";

import { useSearchParams } from "next/navigation";
import { useActionState, useState } from "react";
import { type AdminSignInState, adminSignIn } from "@/lib/actions/admin";

const IDLE: AdminSignInState = { status: "idle" };

/** `expired` given: render without reading the URL (the Suspense fallback). */
export function AdminSignInForm(props: { sandboxAvailable: boolean; expired?: boolean }) {
  return props.expired === undefined ? <FromUrl {...props} /> : <Form sandboxAvailable={props.sandboxAvailable} expired={props.expired} />;
}

function FromUrl({ sandboxAvailable }: { sandboxAvailable: boolean }) {
  const expired = useSearchParams().get("expired") === "1";
  return <Form sandboxAvailable={sandboxAvailable} expired={expired} />;
}

function Form({ sandboxAvailable, expired }: { sandboxAvailable: boolean; expired: boolean }) {
  const [state, action, pending] = useActionState(adminSignIn, IDLE);
  const [env, setEnv] = useState<"live" | "sandbox">("live");
  const error = state.status === "error" ? state.message : null;

  return (
    <form className="card stack" action={action}>
      <div>
        <h1 style={{ fontSize: 22 }}>2settle admin</h1>
        <p className="sub">For 2settle staff. Businesses sign in with an email link instead.</p>
      </div>
      {expired && !error && <p className="banner warn" role="status">Your admin session ended. Sign in again.</p>}
      {sandboxAvailable && (
        <div className="env" role="group" aria-label="Environment">
          <button type="button" className={env === "live" ? "on" : ""} aria-pressed={env === "live"} onClick={() => setEnv("live")}>Live</button>
          <button type="button" className={env === "sandbox" ? "on" : ""} aria-pressed={env === "sandbox"} onClick={() => setEnv("sandbox")}>Sandbox</button>
        </div>
      )}
      <input type="hidden" name="env" value={env} />
      <label className="field">
        Email
        <input className="input" type="email" name="email" autoComplete="username" required />
      </label>
      <label className="field">
        Password
        <input className="input" type="password" name="password" autoComplete="current-password" required />
      </label>
      {error && <p className="banner bad" role="alert">{error}</p>}
      <button className="btn pri" type="submit" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
