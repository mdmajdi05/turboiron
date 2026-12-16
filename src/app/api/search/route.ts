import { NextRequest, NextResponse } from "next/server";
import { searchParts, normalizeSearch } from "@/lib/catalog";
import { allowRateLimit, requestIp } from "@/lib/security";

export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) {
  const ip = requestIp(request);
  const rate = allowRateLimit(`search:${ip}`, 60, 60_000);
  if (!rate.allowed) return NextResponse.json({ error: "Search temporarily unavailable" }, { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } });
  const query = normalizeSearch(request.nextUrl.searchParams.get("q") ?? "");
  if (query.length < 2) return NextResponse.json({ query, results: [] }, { headers: { "Cache-Control": "no-store" } });
  const rows = await searchParts(query, 8);
  const results = rows.map((part) => ({
    id: part.id, slug: part.slug, partNumber: part.partNumber, title: part.title,
    brandName: part.brandName, brandSlug: part.brandSlug, categoryName: part.categoryName, categorySlug: part.categorySlug,
    nsn: part.nsn, cage: part.cage,
  }));
  return NextResponse.json({ query, results }, { headers: { "Cache-Control": "no-store" } });
}
