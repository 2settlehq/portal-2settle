"use client";

import { useOptimistic, useState, useTransition } from "react";
import { setCorridorActive } from "@/lib/actions/admin-corridors";

/** `warn`: the corridor is missing a collection or settlement provider. */
export function CorridorSwitch({ id, active, name, warn }: { id: string; active: boolean; name: string; warn: boolean }) {
  const [on, setOn] = useOptimistic(active);
  const [error, setError] = useState<string | null>(null);
  const [, start] = useTransition();

  function toggle() {
    const next = !on;
    const message = next
      ? `Turn on ${name}? Businesses with approved KYB for this currency can start using it.${warn ? " It's missing a collection or settlement provider, so payments on it will fail." : ""}`
      : `Turn off ${name}? New payments are refused. Payments already in progress finish normally.`;
    if (!window.confirm(message)) return;
    setError(null);
    start(async () => {
      setOn(next);
      const res = await setCorridorActive(id, next);
      if (!res.ok) setError(res.message);
    });
  }

  return (
    <>
      <button className={`switch${on ? " on" : ""}`} type="button" role="switch" aria-checked={on} aria-label={`Turn ${name} ${on ? "off" : "on"}`} onClick={toggle}>
        <i />
      </button>
      {error && (
        <span className="hint" role="alert" style={{ color: "var(--bad)", display: "block" }}>
          {error}
        </span>
      )}
    </>
  );
}
