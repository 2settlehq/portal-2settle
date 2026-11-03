import { type NextRequest, NextResponse } from "next/server";

/**
 * The engine's magic-link email points at
 * `{PORTAL_BASE_URL}/v2/portal/verify?token=…` (tenant.magicLinkEmailBody).
 * With PORTAL_BASE_URL set to this dashboard, that lands here. Forward to
 * /verify without redeeming, so the single-use token is only spent when
 * the person presses Continue.
 */
export function GET(request: NextRequest) {
  const url = new URL("/verify", request.url);
  const token = request.nextUrl.searchParams.get("token");
  if (token) url.searchParams.set("token", token);
  return NextResponse.redirect(url);
}
