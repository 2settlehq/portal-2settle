"use client";

import { createContext, useContext, useState } from "react";

export type Env = "live" | "sandbox";

type PortalState = {
  env: Env;
  setEnv: (env: Env) => void;
};

const PortalContext = createContext<PortalState | null>(null);

/**
 * Shared portal state. Lives in the portal layout, so it survives
 * client-side navigation between portal pages.
 */
export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [env, setEnv] = useState<Env>("live");
  return <PortalContext value={{ env, setEnv }}>{children}</PortalContext>;
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error("usePortal must be used inside <PortalProvider>");
  return ctx;
}

export function SandboxBanner() {
  const { env } = usePortal();
  if (env !== "sandbox") return null;
  return (
    <div className="banner warn" role="status">
      <span>Sandbox. Separate account and data. No real money moves.</span>
    </div>
  );
}
