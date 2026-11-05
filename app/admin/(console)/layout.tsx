import { Suspense } from "react";
import { AdminSidebar } from "@/components/admin-sidebar";
import { currentAdminEnv } from "@/lib/engine/session";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app">
      <Suspense fallback={<AdminSidebar env={null} />}>
        <SidebarWithEnv />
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

async function SidebarWithEnv() {
  return <AdminSidebar env={await currentAdminEnv()} />;
}

async function SandboxBanner() {
  if ((await currentAdminEnv()) !== "sandbox") return null;
  return (
    <div className="banner warn" role="status">
      <span>Sandbox admin. Changes here only affect the sandbox engine.</span>
    </div>
  );
}
