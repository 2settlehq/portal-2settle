"use client";

import { type ReactNode, useEffect, useId, useRef } from "react";

/**
 * A modal built on the native <dialog>: focus is trapped, Esc and a click
 * on the backdrop close it, and the page behind is inert while it's open.
 */
export function Dialog({
  open,
  title,
  onClose,
  children,
  actions,
  wide = false,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  actions: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`dialog${wide ? " wide" : ""}`}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        // The dialog's own padding is also the dialog element, so check the
        // click actually landed outside its box (on the backdrop).
        if (e.target !== e.currentTarget) return;
        const r = e.currentTarget.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) onClose();
      }}
    >
      <div className="stack" style={{ gap: 16 }}>
        <h2 id={titleId}>{title}</h2>
        <div className="sub">{children}</div>
        <div className="row" style={{ justifyContent: "flex-end" }}>
          {actions}
        </div>
      </div>
    </dialog>
  );
}
