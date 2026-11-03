import { isEnvConfigured } from "@/lib/engine/config";
import { getMe } from "@/lib/engine/queries";
import { currentEnv } from "@/lib/engine/session";
import { Sidebar } from "./sidebar";

/** Sidebar with the signed-in tenant. Reads the session, so render it inside Suspense. */
export async function TenantSidebar() {
  const [env, me] = await Promise.all([currentEnv(), getMe()]);
  return <Sidebar tenant={{ name: me.name, status: me.status }} env={env} sandboxAvailable={isEnvConfigured("sandbox")} />;
}

export function SidebarFallback() {
  return <Sidebar tenant={null} env="live" sandboxAvailable={isEnvConfigured("sandbox")} />;
}

export async function SandboxBanner() {
  if ((await currentEnv()) !== "sandbox") return null;
  return (
    <div className="banner warn" role="status">
      <span>Sandbox. Separate account and data. No real money moves.</span>
    </div>
  );
}
