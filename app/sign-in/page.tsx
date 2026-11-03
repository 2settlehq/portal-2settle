import type { Metadata } from "next";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { isEnvConfigured } from "@/lib/engine/config";
import { SignInFlow } from "./sign-in-flow";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  const sandboxAvailable = isEnvConfigured("sandbox");
  return (
    <div className="app" style={{ alignItems: "center", justifyContent: "center", padding: "32px 16px" }}>
      <main style={{ width: "100%", maxWidth: 400, display: "flex", flexDirection: "column", gap: 20 }}>
        <div className="brand" style={{ justifyContent: "center" }}>
          <Logo height={64} priority />
        </div>
        {/* Reads ?env and ?expired from the URL. */}
        <Suspense fallback={<SignInFlow env="live" sandboxAvailable={sandboxAvailable} />}>
          <SignInFlow fromUrl sandboxAvailable={sandboxAvailable} />
        </Suspense>
      </main>
    </div>
  );
}
