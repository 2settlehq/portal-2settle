"use client";

import { useSearchParams } from "next/navigation";
import { useActionState, useState } from "react";
import { type AuthFormState, register, requestLink } from "@/lib/actions/auth";

type Env = "live" | "sandbox";

const IDLE: AuthFormState = { status: "idle" };

export function SignInFlow(props: { fromUrl?: boolean; env?: Env; sandboxAvailable: boolean }) {
  return props.fromUrl ? <FromUrl sandboxAvailable={props.sandboxAvailable} /> : <Flow env={props.env ?? "live"} expired={false} sandboxAvailable={props.sandboxAvailable} />;
}

function FromUrl({ sandboxAvailable }: { sandboxAvailable: boolean }) {
  const params = useSearchParams();
  const env: Env = params.get("env") === "sandbox" && sandboxAvailable ? "sandbox" : "live";
  return <Flow env={env} expired={params.get("expired") === "1"} sandboxAvailable={sandboxAvailable} />;
}

function Flow({ env: initialEnv, expired, sandboxAvailable }: { env: Env; expired: boolean; sandboxAvailable: boolean }) {
  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [env, setEnv] = useState<Env>(initialEnv);
  const [signinState, signinAction, signinPending] = useActionState(requestLink, IDLE);
  const [registerState, registerAction, registerPending] = useActionState(register, IDLE);
  const [dismissed, setDismissed] = useState<AuthFormState | null>(null);

  const state = mode === "signin" ? signinState : registerState;
  const sent = state.status === "sent" && state !== dismissed ? state : null;

  if (sent) {
    return (
      <section className="card stack" aria-live="polite">
        <h1 style={{ fontSize: 22 }}>Check your email</h1>
        <p className="sub">
          If <strong>{sent.email}</strong> is registered{env === "sandbox" ? " in sandbox" : ""}, a sign-in link is on its way. It works once and
          expires in 15 minutes.
        </p>
        <button className="linkbtn" type="button" onClick={() => setDismissed(state)}>Use a different email</button>
      </section>
    );
  }

  const envPicker = sandboxAvailable && (
    <div className="env" role="group" aria-label="Environment">
      <button type="button" className={env === "live" ? "on" : ""} aria-pressed={env === "live"} onClick={() => setEnv("live")}>Live</button>
      <button type="button" className={env === "sandbox" ? "on" : ""} aria-pressed={env === "sandbox"} onClick={() => setEnv("sandbox")}>Sandbox</button>
    </div>
  );
  const error = state.status === "error" ? state.message : null;

  if (mode === "register") {
    return (
      <form className="card stack" action={registerAction}>
        <h1 style={{ fontSize: 22 }}>Create your account</h1>
        {envPicker}
        <input type="hidden" name="env" value={env} />
        <label className="field">
          Business name
          <input className="input" name="business" placeholder="Acme Finance" autoComplete="organization" required />
        </label>
        <label className="field">
          Work email
          <input className="input" type="email" name="email" placeholder="you@company.com" autoComplete="email" required />
          <span className="hint">This becomes your business&apos;s one sign-in</span>
        </label>
        {error && <p className="banner bad" role="alert">{error}</p>}
        <button className="btn pri" type="submit" disabled={registerPending}>{registerPending ? "Creating account…" : "Create account"}</button>
        <p className="sub" style={{ fontSize: 13 }}>
          Already registered?{" "}
          <button className="linkbtn" type="button" onClick={() => setMode("signin")}>Sign in</button>
        </p>
      </form>
    );
  }

  return (
    <form className="card stack" action={signinAction}>
      <h1 style={{ fontSize: 22 }}>Sign in</h1>
      {expired && !error && (
        <p className="banner warn" role="status">Your session ended. Sign in again to continue.</p>
      )}
      {envPicker}
      <input type="hidden" name="env" value={env} />
      <label className="field">
        Work email
        <input className="input" type="email" name="email" placeholder="you@company.com" autoComplete="email" required />
      </label>
      {error && <p className="banner bad" role="alert">{error}</p>}
      <button className="btn pri" type="submit" disabled={signinPending}>{signinPending ? "Sending…" : "Email me a sign-in link"}</button>
      <p className="sub" style={{ fontSize: 13 }}>
        New to 2settle?{" "}
        <button className="linkbtn" type="button" onClick={() => setMode("register")}>Create an account</button>
      </p>
    </form>
  );
}
