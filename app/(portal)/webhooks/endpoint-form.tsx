"use client";

import { useState } from "react";

export function EndpointForm() {
  const [url, setUrl] = useState("https://acme.example/hooks/payments");
  const [saved, setSaved] = useState(url);
  const [error, setError] = useState<string | null>(null);

  function save(e: React.FormEvent) {
    e.preventDefault();
    const value = url.trim();
    let parsed: URL | null = null;
    try {
      parsed = new URL(value);
    } catch {
      parsed = null;
    }
    if (!parsed || parsed.protocol !== "https:") {
      setError("Enter a full HTTPS address, for example https://example.com/hooks.");
      return;
    }
    setError(null);
    setSaved(value);
  }

  const dirty = url.trim() !== saved;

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
        />
        <span id="endpoint-hint" className="hint" style={error ? { color: "var(--bad)" } : undefined}>
          {error ?? "Must be a public HTTPS address"}
        </span>
      </label>
      <div className="row">
        <button className="btn pri" type="submit" disabled={!dirty}>Save endpoint</button>
        {!dirty && !error && <span className="hint" aria-live="polite">Saved</span>}
      </div>
      <p className="sub" style={{ fontSize: 13 }}>
        Your signing secret is shown once, the first time you save an endpoint. Changing the URL later keeps the same secret.
      </p>
    </form>
  );
}
