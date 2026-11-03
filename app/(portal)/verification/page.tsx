import type { Metadata } from "next";
import { VerificationFlow } from "./verification-flow";

export const metadata: Metadata = { title: "Verification" };

export default function VerificationPage() {
  return <VerificationFlow />;
}
