import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { adminSignOut } from "@/lib/actions/admin";
import { currentAdminEnv } from "@/lib/engine/session";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app" style={{ flexDirection: "column" }}>
      <header className="row" style={{ justifyContent: "space-between", padding: "12px 16px", borderBottom: "1px solid var(--line)" }}>
        <div className="row" style={{ gap: 12 }}>
          <Logo height={28} />
          <strong>Admin</strong>
          <Suspense fallback={null}>
            <EnvBadge />
          </Suspense>
        </div>
        <form action={adminSignOut}>
          <button className="btn" type="submit">Sign out</button>
        </form>
      </header>
      <main className="main">
        <div className="wrap">{children}</div>
      </main>
    </div>
  );
}

async function EnvBadge() {
  const env = await currentAdminEnv();
  return <span className={`badge ${env === "live" ? "ok" : "warn"}`}>{env === "live" ? "Live" : "Sandbox"}</span>;
}
