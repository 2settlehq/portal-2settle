import { type NextRequest, NextResponse } from "next/server";
import { ENV_COOKIE, tokenCookie } from "@/lib/engine/cookies";

/**
 * Optimistic check only: sends visitors without a session cookie for the
 * selected environment to sign-in before any portal page renders. The
 * engine still validates the token on every call (see lib/engine/client.ts).
 */
export function proxy(request: NextRequest) {
  const env = request.cookies.get(ENV_COOKIE)?.value === "sandbox" ? "sandbox" : "live";
  if (request.cookies.has(tokenCookie(env))) return NextResponse.next();

  const url = new URL("/sign-in", request.url);
  url.searchParams.set("env", env);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    "/onboarding/:path*",
    "/overview/:path*",
    "/payments/:path*",
    "/settlements/:path*",
    "/balance/:path*",
    "/verification/:path*",
    "/corridors/:path*",
    "/api-keys/:path*",
    "/webhooks/:path*",
  ],
};
