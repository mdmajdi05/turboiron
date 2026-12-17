import type { MetadataRoute } from "next";
import { routesForChunk } from "@/lib/sitemap";
export { generateSitemaps } from "@/lib/sitemap";

export default async function sitemap({ id }: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  const chunkId = Number(await id);
  if (!Number.isInteger(chunkId) || chunkId < 0) return [];

  const entries = await routesForChunk(chunkId);
  return entries.map(({ loc, lastmod }) => ({
    url: loc,
    ...(lastmod ? { lastModified: new Date(lastmod) } : {}),
  }));
}
