import { isEnvConfigured } from "@/lib/engine/config";
import { getMe } from "@/lib/engine/queries";
import { currentEnv } from "@/lib/engine/session";
import { EngineError } from "@/lib/engine/client";
import { Sidebar, type SidebarTenant } from "./sidebar";

/** Sidebar with the signed-in tenant. Reads the session, so render it inside Suspense. */
export async function TenantSidebar() {
  const env = await currentEnv();
  let tenant: SidebarTenant = null;
  try {
    const me = await getMe();
    tenant = { name: me.name, status: me.status };
  } catch (err) {
    // The layout sits outside the page error boundary, so an engine outage
    // must not take the navigation down with it. Auth redirects still apply.
    if (!(err instanceof EngineError)) throw err;
    tenant = { name: "Unavailable", status: "unavailable" };
  }
  return <Sidebar tenant={tenant} env={env} sandboxAvailable={isEnvConfigured("sandbox")} />;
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
