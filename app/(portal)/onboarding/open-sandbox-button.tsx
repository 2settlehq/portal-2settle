"use client";

import { useTransition } from "react";
import { switchEnvironment } from "@/lib/actions/auth";

export function OpenSandboxButton({ available }: { available: boolean }) {
  const [pending, start] = useTransition();
  if (!available) {
    return (
      <button className="btn" type="button" disabled title="Sandbox is not available yet">
        Sandbox coming soon
      </button>
    );
  }
  return (
    <button className="btn" type="button" disabled={pending} onClick={() => start(() => switchEnvironment("sandbox"))}>
      {pending ? "Opening sandbox…" : "Open sandbox"}
    </button>
  );
}
