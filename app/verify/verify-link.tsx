"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { type VerifyState, redeemLink } from "@/lib/actions/auth";

const IDLE: VerifyState = { status: "idle" };

export function VerifyLink() {
  const token = useSearchParams().get("token") ?? "";
  const [state, action, pending] = useActionState(redeemLink, IDLE);

  if (!token || state.status === "invalid") {
    return (
      <section className="card stack">
        <h1 style={{ fontSize: 22 }}>This link no longer works</h1>
        <p className="sub">Sign-in links work once and expire after 15 minutes. Request a new one.</p>
        <Link className="btn pri" href="/sign-in">Get a new link</Link>
      </section>
    );
  }

  return (
    <form className="card stack" action={action}>
      <h1 style={{ fontSize: 22 }}>Sign in to 2settle</h1>
      <p className="sub">Continue to open your dashboard. This link works once.</p>
      <input type="hidden" name="token" value={token} />
      {state.status === "error" && <p className="banner bad" role="alert">{state.message}</p>}
      <button className="btn pri" type="submit" disabled={pending}>{pending ? "Signing in…" : "Continue to dashboard"}</button>
    </form>
  );
}
