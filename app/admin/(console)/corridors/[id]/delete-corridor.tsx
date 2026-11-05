"use client";

import { useState, useTransition } from "react";
import { deleteCorridor } from "@/lib/actions/admin-corridors";

export function DeleteCorridor({ id, name }: { id: string; name: string }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function onDelete() {
    const typed = window.prompt(
      `Delete ${name} permanently? Its provider settings and every business's opt-in are removed. This can't be undone.\n\nType DELETE to confirm.`,
    );
    if (typed !== "DELETE") return;
    setError(null);
    start(async () => {
      // On success the action redirects to the list.
      const res = await deleteCorridor(id);
      if (!res.ok) setError(res.message);
    });
  }

  return (
    <section className="card stack" style={{ borderColor: "var(--bad)" }}>
      <h2>Delete corridor</h2>
      <p className="sub">
        Only possible if no payment has ever used it. A corridor with payment history can only be switched off, so its records stay intact.
      </p>
      {error && <p className="banner bad" role="alert">{error}</p>}
      <div>
        <button className="btn" type="button" style={{ color: "var(--bad)" }} disabled={pending} onClick={onDelete}>
          {pending ? "Deleting…" : "Delete corridor"}
        </button>
      </div>
    </section>
  );
}
