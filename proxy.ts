import { type NextRequest, NextResponse } from "next/server";
import { ADMIN_ENV_COOKIE, ENV_COOKIE, adminTokenCookie, tokenCookie } from "@/lib/engine/cookies";

/**
 * Optimistic check only: sends visitors without a session cookie for the
 * selected environment to sign-in before any page renders. The engine
 * still validates the token on every call (see lib/engine/client.ts).
 *
 * Admin pages use the separate admin session, never the tenant one.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (pathname === "/admin/sign-in") return NextResponse.next();
    const env = request.cookies.get(ADMIN_ENV_COOKIE)?.value === "sandbox" ? "sandbox" : "live";
    if (request.cookies.has(adminTokenCookie(env))) return NextResponse.next();
    return NextResponse.redirect(new URL("/admin/sign-in", request.url));
  }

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
    "/admin",
    "/admin/:path*",
  ],
};
