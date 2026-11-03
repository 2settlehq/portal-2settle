"use client";

import Link from "next/link";
import { useState } from "react";

type View = "signin" | "register" | "sent" | "expired";

export function SignInFlow() {
  const [view, setView] = useState<View>("signin");

  function send(e: React.FormEvent) {
    e.preventDefault();
    setView("sent");
  }

  if (view === "register") {
    return (
      <form className="card stack" onSubmit={send}>
        <h1 style={{ fontSize: 22 }}>Create your account</h1>
        <label className="field">
          Business name
          <input className="input" name="business" placeholder="Acme Finance" required />
        </label>
        <label className="field">
          Work email
          <input className="input" type="email" name="email" placeholder="you@company.com" required />
          <span className="hint">This becomes your business&apos;s one sign-in</span>
        </label>
        <button className="btn pri" type="submit">Create account</button>
        <p className="sub" style={{ fontSize: 13 }}>
          Already registered?{" "}
          <button className="linkbtn" type="button" onClick={() => setView("signin")}>Sign in</button>
        </p>
      </form>
    );
  }

  if (view === "sent") {
    return (
      <section className="card stack" aria-live="polite">
        <h1 style={{ fontSize: 22 }}>Check your email</h1>
        <p className="sub">
          If that email is registered, a sign-in link is on its way. It works once and expires in 15 minutes.
        </p>
        <Link className="btn pri" href="/onboarding">Prototype: open the link</Link>
        <button className="btn" type="button" onClick={() => setView("expired")}>Prototype: link expired</button>
        <button className="linkbtn" type="button" onClick={() => setView("signin")}>Use a different email</button>
      </section>
    );
  }

  if (view === "expired") {
    return (
      <section className="card stack">
        <h1 style={{ fontSize: 22 }}>This link no longer works</h1>
        <p className="sub">Sign-in links work once and expire after 15 minutes. Request a new one.</p>
        <button className="btn pri" type="button" onClick={() => setView("signin")}>Get a new link</button>
      </section>
    );
  }

  return (
    <form className="card stack" onSubmit={send}>
      <h1 style={{ fontSize: 22 }}>Sign in</h1>
      <label className="field">
        Work email
        <input className="input" type="email" name="email" placeholder="you@company.com" required />
      </label>
      <button className="btn pri" type="submit">Email me a sign-in link</button>
      <p className="sub" style={{ fontSize: 13 }}>
        New to 2settle?{" "}
        <button className="linkbtn" type="button" onClick={() => setView("register")}>Create an account</button>
      </p>
    </form>
  );
}
