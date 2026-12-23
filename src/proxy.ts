import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

function isAuthorizedForSeoDetails(request: NextRequest): boolean {
  const expectedUser = process.env.SEO_USER;
  const expectedPass = process.env.SEO_PASSWORD;
  if (!expectedUser || !expectedPass) return false;
  const auth = request.headers.get("authorization");
  if (!auth || !auth.startsWith("Basic ")) return false;
  const decoded = Buffer.from(auth.slice(6), "base64").toString("utf8");
  const colonIdx = decoded.indexOf(":");
  if (colonIdx === -1) return false;
  return safeEqual(decoded.slice(0, colonIdx), expectedUser)
    && safeEqual(decoded.slice(colonIdx + 1), expectedPass);
}

export function proxy(request:NextRequest){
  const isSeoDetails =
    request.nextUrl.pathname === "/seo-details"
    || request.nextUrl.pathname.startsWith("/seo-details/");
  if (isSeoDetails && !isAuthorizedForSeoDetails(request)) {
    return new NextResponse("Unauthorized", {
      status: 401,
      headers: {
        "WWW-Authenticate": 'Basic realm="SEO Team"',
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  }
  const isDev=process.env.NODE_ENV!=="production";
  /*
   * Statically prerendered pages are served from the build cache, so a
   * per-request nonce can never be attached to their inline scripts and the
   * browser would block every script (leaving the loading splash on screen).
   * Inline scripts therefore have to be allowed, while the rest of the policy
   * stays restrictive.
   */
  const scriptSrc=["'self'","'unsafe-inline'","https://challenges.cloudflare.com","https://www.googletagmanager.com","https://www.google-analytics.com","https://*.clarity.ms", ...(isDev?["'unsafe-eval'"]:[])].join(" ");
  const connectSrc=["'self'","https://challenges.cloudflare.com","https://www.googletagmanager.com","https://www.google-analytics.com","https://*.google-analytics.com","https://*.clarity.ms"].join(" ");
  const csp=[
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data: https://fonts.gstatic.com",
    `connect-src ${connectSrc}`,
    "frame-src https://challenges.cloudflare.com",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "upgrade-insecure-requests",
  ].join("; ");
  const requestHeaders=new Headers(request.headers);
  requestHeaders.set("Content-Security-Policy",csp);
  const response=NextResponse.next({request:{headers:requestHeaders}});
  response.headers.set("Content-Security-Policy",csp);
  response.headers.set("X-Frame-Options","DENY");
  response.headers.set("X-Content-Type-Options","nosniff");
  response.headers.set("Referrer-Policy","strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy","camera=(), microphone=(), geolocation=(), payment=()");
  response.headers.set("Cross-Origin-Opener-Policy","same-origin");
  if(!isDev)response.headers.set("Strict-Transport-Security","max-age=63072000; includeSubDomains; preload");
  if (isSeoDetails) response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config={matcher:["/((?!_next/static|_next/image|favicon.ico|images/).*)"]};
