"use client";

import { useState, useTransition } from "react";
import { resolveKyb } from "@/lib/actions/admin";

/**
 * `checksFailed`: automated checks failed or never ran, so approving means
 * the admin verified the business by hand. That needs a note saying how.
 */
export function ReviewActions({ caseId, businessName, checksFailed }: { caseId: string; businessName: string; checksFailed: boolean }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function decide(approved: boolean) {
    if (approved && checksFailed && !reason.trim()) {
      setError("Automated checks didn't pass, so approving is a manual verification. Note how you verified this business (documents seen, CAC portal, call) first.");
      return;
    }
    const warning = checksFailed ? " Automated checks did not pass: you are approving on your own manual verification." : "";
    if (approved && !window.confirm(`Approve ${businessName}? They go live immediately: API keys and corridors unlock.${warning}`)) return;
    setError(null);
    start(async () => {
      const res = await resolveKyb(caseId, approved, reason);
      if (!res.ok) setError(res.message);
    });
  }

  return (
    <div className="stack" style={{ gap: 12 }}>
      <label className="field">
        Note
        <textarea
          className="input"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder={
            checksFailed
              ? "Required. How you verified this business by hand, or why you're rejecting. Kept on the case, not shown to the business."
              : "Required to reject. Kept on the case, not shown to the business."
          }
        />
      </label>
      {error && <p className="banner bad" role="alert">{error}</p>}
      <div className="row">
        <button className="btn pri" type="button" disabled={pending} onClick={() => decide(true)}>
          {pending ? "Saving…" : "Approve"}
        </button>
        <button className="btn" type="button" disabled={pending} onClick={() => decide(false)}>
          Reject
        </button>
      </div>
    </div>
  );
}
