import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";
import { SERVICES } from "@/lib/services";

// Optimistic only: no session cookie, straight to sign-in. Every admin page and action still checks the session and
// role on the server (lib/auth/guard.ts), so a forged cookie gets no further than this redirect.
export function proxy(req: NextRequest) {
  // an unknown service answers 404: with Cache Components the page's own notFound() comes after a 200 has been sent
  const service = /^\/advisory\/([^/]+)$/.exec(req.nextUrl.pathname)?.[1];
  if (service) return SERVICES.some((s) => s.slug === service) ? NextResponse.next() : NextResponse.rewrite(new URL("/not-found", req.url));
  if (getSessionCookie(req)) return NextResponse.next();
  const url = new URL("/sign-in", req.url);
  url.searchParams.set("next", req.nextUrl.pathname);
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/admin", "/admin/:path*", "/advisory/:slug"] };
