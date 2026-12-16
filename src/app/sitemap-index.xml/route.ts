import { indexXml } from "@/lib/sitemap";

export const revalidate = 3600;

export async function GET() {
  // indexXml() delegates to generateSitemaps() in @/lib/sitemap
  const xml = await indexXml();
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
