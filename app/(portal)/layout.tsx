import { Suspense } from "react";
import { SandboxBanner, SidebarFallback, TenantSidebar } from "@/components/portal-shell";

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app">
      <Suspense fallback={<SidebarFallback />}>
        <TenantSidebar />
      </Suspense>
      <main className="main">
        <div className="wrap">
          <Suspense fallback={null}>
            <SandboxBanner />
          </Suspense>
          {children}
        </div>
      </main>
    </div>
  );
}
