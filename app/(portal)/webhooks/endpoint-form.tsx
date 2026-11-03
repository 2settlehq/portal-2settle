"use client";

import { useState, useTransition } from "react";
import { CopyButton } from "@/components/copy-button";
import { saveWebhook } from "@/lib/actions/developer";

export function EndpointForm({ saved }: { saved: string }) {
  const [url, setUrl] = useState(saved || "https://");
  const [error, setError] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const dirty = url.trim() !== saved;

  function save(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    start(async () => {
      const res = await saveWebhook(url);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      setUrl(res.url);
      if (res.signingSecret) setSecret(res.signingSecret);
    });
  }

  return (
    <form className="card stack" onSubmit={save} noValidate>
      <label className="field">
        Endpoint URL
        <input
          className="input"
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          aria-invalid={!!error}
          aria-describedby="endpoint-hint"
          placeholder="https://example.com/hooks/2settle"
        />
        <span id="endpoint-hint" className="hint" style={error ? { color: "var(--bad)" } : undefined} role={error ? "alert" : undefined}>
          {error ?? "Must be a public HTTPS address"}
        </span>
      </label>
      <div className="row">
        <button className="btn pri" type="submit" disabled={!dirty || pending}>{pending ? "Saving…" : "Save endpoint"}</button>
        {!dirty && saved && !error && <span className="hint" aria-live="polite">Saved</span>}
      </div>

      {secret ? (
        <div className="stack" style={{ gap: 8 }} aria-live="polite">
          <div className="field">
            Signing secret
            <span className="secret">
              <span className="mono" style={{ overflowWrap: "anywhere" }}>{secret}</span>
              <CopyButton value={secret} />
            </span>
            <span className="hint">Shown once. Store it now; it verifies every webhook we send you.</span>
          </div>
          <div>
            <button className="btn" type="button" onClick={() => setSecret(null)}>I have saved it</button>
          </div>
        </div>
      ) : (
        <p className="sub" style={{ fontSize: 13 }}>
          Your signing secret is shown once, the first time you save an endpoint. Changing the URL later keeps the same secret.
        </p>
      )}
    </form>
  );
}
