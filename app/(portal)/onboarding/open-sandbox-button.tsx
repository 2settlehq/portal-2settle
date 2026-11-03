"use client";

import { usePortal } from "@/components/portal-context";

export function OpenSandboxButton() {
  const { env, setEnv } = usePortal();
  return (
    <button className="btn" type="button" onClick={() => setEnv("sandbox")} disabled={env === "sandbox"}>
      {env === "sandbox" ? "You are in sandbox" : "Open sandbox"}
    </button>
  );
}
