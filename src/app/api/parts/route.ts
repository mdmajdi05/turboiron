import { NextRequest, NextResponse } from "next/server";
import { listParts, normalizeSearch } from "@/lib/catalog";
import { allowRateLimit, requestIp } from "@/lib/security";
import type { PartFilters } from "@/types";
export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) {
  const rate = allowRateLimit(`parts:${requestIp(request)}`, 60, 60_000);
  if (!rate.allowed) return NextResponse.json({ error: "Request temporarily unavailable" }, { status: 429 });
  const params = request.nextUrl.searchParams;
  const filters: PartFilters = {
    q: normalizeSearch(params.get("q") ?? "").slice(0,64), category: params.get("category")?.slice(0,100) ?? undefined,
    brand: params.get("brand")?.slice(0,100) ?? undefined, platform: params.get("platform")?.slice(0,120) ?? undefined,
    availability: params.get("availability")?.slice(0,80) ?? undefined,
    sort: (["relevance","title-asc","brand-asc","newest"].includes(params.get("sort") ?? "") ? params.get("sort") : undefined) as PartFilters["sort"],
    page: Math.min(Math.max(Number(params.get("page") ?? 1) || 1, 1), 100_000),
  };
  const result = await listParts(filters);
  return NextResponse.json({ ...result, parts: result.parts.map(({ searchText, ...part }) => part) }, { headers: { "Cache-Control": "no-store" } });
}
