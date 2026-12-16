import { generateSitemaps, renderUrlset, routesForChunk } from "@/lib/sitemap";

export const dynamic = "force-dynamic";

/**
 * Serves one sitemap chunk: `/sitemaps/0.xml` holds the non-product routes,
 * `/sitemaps/1.xml` … `/sitemaps/N.xml` hold product URLs.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id: rawId } = await params;

  const match = /^(\d+)(?:\.xml)?$/i.exec(rawId);
  if (!match) return new Response("Not Found", { status: 404 });

  const id = Number(match[1]);
  const chunks = await generateSitemaps();
  if (!chunks.some((chunk) => chunk.id === id)) {
    return new Response("Not Found", { status: 404 });
  }

  const entries = await routesForChunk(id);
  return new Response(renderUrlset(entries), {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
    },
  });
}
