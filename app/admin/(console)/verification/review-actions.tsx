"use client";

import { useRef, useState, useTransition } from "react";
import { Dialog } from "@/components/dialog";
import { resolveKyb } from "@/lib/actions/admin";

/**
 * `manual`: why approving is a manual verification. "not-run" means no
 * provider checked the business, "failed" means the automated checks
 * failed. Either way the admin must note how they verified it by hand.
 */
export type ManualReason = "not-run" | "failed" | null;

type Open =
  | { kind: "none" }
  | { kind: "need-note" }
  | { kind: "confirm-approve" }
  | { kind: "error"; title: string; message: string };

export function ReviewActions({ caseId, businessName, manual }: { caseId: string; businessName: string; manual: ManualReason }) {
  const [reason, setReason] = useState("");
  const [open, setOpen] = useState<Open>({ kind: "none" });
  const [pending, start] = useTransition();
  const noteRef = useRef<HTMLTextAreaElement>(null);

  const close = () => setOpen({ kind: "none" });

  function submit(approved: boolean) {
    close();
    start(async () => {
      const res = await resolveKyb(caseId, approved, reason);
      if (!res.ok) setOpen({ kind: "error", title: "Couldn't update this case", message: res.message });
    });
  }

  function approve() {
    if (manual && !reason.trim()) setOpen({ kind: "need-note" });
    else setOpen({ kind: "confirm-approve" });
  }

  function reject() {
    if (!reason.trim()) {
      setOpen({ kind: "error", title: "Add a reason first", message: "Say why you're rejecting this business in the note. It's kept on the case." });
      return;
    }
    submit(false);
  }

  const manualWhy =
    manual === "failed"
      ? "The automated checks failed for this business"
      : "No automated checks ran for this business (Youverify is not enabled)";

  return (
    <div className="stack" style={{ gap: 12 }}>
      <label className="field">
        Note
        <textarea
          ref={noteRef}
          className="input"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder={
            manual
              ? "Required. How you verified this business by hand (CAC certificate, CAC portal, call), or why you're rejecting. Kept on the case, not shown to the business."
              : "Required to reject. Kept on the case, not shown to the business."
          }
        />
      </label>
      <div className="row">
        <button className="btn pri" type="button" disabled={pending} onClick={approve}>
          {pending ? "Saving…" : "Approve"}
        </button>
        <button className="btn" type="button" disabled={pending} onClick={reject}>
          Reject
        </button>
      </div>

      <Dialog
        open={open.kind === "need-note"}
        title="Add a verification note first"
        onClose={close}
        actions={
          <button
            className="btn pri"
            type="button"
            onClick={() => {
              close();
              // Wait for the dialog to close so focus isn't restored over this.
              requestAnimationFrame(() => noteRef.current?.focus());
            }}
          >
            Write note
          </button>
        }
      >
        {manualWhy}, so approving means you verified it yourself. Note how you did it (CAC certificate checked, CAC portal
        search, call with the director) before approving.
      </Dialog>

      <Dialog
        open={open.kind === "confirm-approve"}
        title={`Approve ${businessName}?`}
        onClose={close}
        actions={
          <>
            <button className="btn" type="button" onClick={close}>
              Cancel
            </button>
            <button className="btn pri" type="button" onClick={() => submit(true)}>
              Approve
            </button>
          </>
        }
      >
        They go live immediately: API keys and corridors unlock.
        {manual && ` ${manualWhy}: you are approving on your own manual verification.`}
      </Dialog>

      <Dialog
        open={open.kind === "error"}
        title={open.kind === "error" ? open.title : ""}
        onClose={close}
        actions={
          <button className="btn pri" type="button" onClick={close}>
            OK
          </button>
        }
      >
        {open.kind === "error" ? open.message : null}
      </Dialog>
    </div>
  );
}
