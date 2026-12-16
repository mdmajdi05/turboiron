import { NextRequest, NextResponse } from "next/server";
import { allowRateLimit, createFormTimeToken, requestIp } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const rate = allowRateLimit(`form-token:${requestIp(request)}`, 60, 60_000);
  if (!rate.allowed) return NextResponse.json({ error: "Unable to initialise form" }, { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds), "Cache-Control": "no-store" } });
  const token = createFormTimeToken();
  if (!token) return NextResponse.json({ error: "Unable to initialise form" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  return NextResponse.json({ token }, { headers: { "Cache-Control": "no-store", "Pragma": "no-cache" } });
}
