import type { Metadata } from "next";
import { Logo } from "@/components/logo";
import { SignInFlow } from "./sign-in-flow";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <div className="app" style={{ alignItems: "center", justifyContent: "center", padding: "32px 16px" }}>
      <main style={{ width: "100%", maxWidth: 400, display: "flex", flexDirection: "column", gap: 20 }}>
        <div className="brand" style={{ justifyContent: "center" }}>
          <Logo height={64} priority />
        </div>
        <SignInFlow />
      </main>
    </div>
  );
}
