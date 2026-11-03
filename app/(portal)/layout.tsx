import { PortalProvider, SandboxBanner } from "@/components/portal-context";
import { Sidebar } from "@/components/sidebar";

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <PortalProvider>
      <div className="app">
        <Sidebar />
        <main className="main">
          <div className="wrap">
            <SandboxBanner />
            {children}
          </div>
        </main>
      </div>
    </PortalProvider>
  );
}
