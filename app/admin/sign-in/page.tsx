import type { Metadata } from "next";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { isEnvConfigured } from "@/lib/engine/config";
import { AdminSignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false } };

export default function AdminSignInPage() {
  const sandboxAvailable = isEnvConfigured("sandbox");
  return (
    <div className="app" style={{ alignItems: "center", justifyContent: "center", padding: "32px 16px" }}>
      <main style={{ width: "100%", maxWidth: 400, display: "flex", flexDirection: "column", gap: 20 }}>
        <div className="brand" style={{ justifyContent: "center" }}>
          <Logo height={64} priority />
        </div>
        {/* Reads ?expired from the URL. */}
        <Suspense fallback={<AdminSignInForm sandboxAvailable={sandboxAvailable} expired={false} />}>
          <AdminSignInForm sandboxAvailable={sandboxAvailable} />
        </Suspense>
      </main>
    </div>
  );
}
