import "server-only";
import {
  getSearchIndex,
  getBrands,
  getCategories,
  getPlatforms,
  getGuides,
  getNavigation,
  getFooterSitemap,
  getSiteConfig,
} from "@/lib/data";

/** XML sitemap protocol limit is 50,000 URLs / 50 MB per file. Default 600 per chunk so index has >= 6 segments; override with SITEMAP_CHUNK. */
export const SITEMAP_CHUNK = Math.min(Math.max(Number(process.env.SITEMAP_CHUNK) || 600, 1), 50000);

export type SitemapEntry = { loc: string; lastmod?: string };

async function loadSitemapSource() {
  const [index, brands, categories, platforms, guides, navigation, footer, site] = await Promise.all([
    getSearchIndex(),
    getBrands(),
    getCategories(),
    getPlatforms(),
    getGuides(),
    getNavigation(),
    getFooterSitemap(),
    getSiteConfig(),
  ]);

  const staticHrefs = [
    ...new Set([
      "/",
      ...navigation.map((item) => item.href),
      ...footer.company.map((item) => item.href),
      ...footer.catalogue.map((item) => item.href),
      ...footer.support.map((item) => item.href),
      ...(footer.indexablePages ?? []).map((item) => item.href),
    ]),
  ].filter((href) => href.startsWith("/") && !href.includes("?") && !href.includes("#"));

  return {
    domain: site.domain,
    indexableParts: index.filter((item) => item.seoIndexable),
    indexableBrands: brands.filter((item) => item.count >= 3),
    categories,
    indexablePlatforms: platforms.filter((item) => item.partCount >= 3),
    guides,
    staticHrefs,
  };
}

export async function pageEntries(): Promise<SitemapEntry[]> {
  const data = await loadSitemapSource();
  const entries: SitemapEntry[] = [
    ...data.staticHrefs.map((href) => ({ loc: `${data.domain}${href}` })),
    ...data.indexableBrands.map((item) => ({ loc: `${data.domain}/brands/${item.slug}` })),
    ...data.categories.map((item) => ({ loc: `${data.domain}/categories/${item.slug}` })),
    ...data.indexablePlatforms.map((item) => ({ loc: `${data.domain}/platforms/${item.slug}` })),
    ...data.guides.map((item) => {
      const publishedAt =
        item.publishedAt && !Number.isNaN(Date.parse(item.publishedAt))
          ? new Date(item.publishedAt).toISOString()
          : undefined;
      return { loc: `${data.domain}/blog/${item.slug}`, ...(publishedAt ? { lastmod: publishedAt } : {}) };
    }),
  ];
  return entries;
}

export async function productChunkCount(): Promise<number> {
  const data = await loadSitemapSource();
  return Math.max(1, Math.ceil(data.indexableParts.length / SITEMAP_CHUNK));
}

/** Chunk ids: 0 = non-product routes, 1..N = product chunks. */
export async function generateSitemaps(): Promise<{ id: number }[]> {
  const count = await productChunkCount();
  return Array.from({ length: count + 1 }, (_, id) => ({ id }));
}

export async function productEntries(chunk: number): Promise<SitemapEntry[]> {
  const data = await loadSitemapSource();
  const start = (chunk - 1) * SITEMAP_CHUNK;
  return data.indexableParts
    .slice(start, start + SITEMAP_CHUNK)
    .map((item) => ({ loc: `${data.domain}/parts/${item.slug}` }));
}

/** Entries for one chunk id: 0 = pages, 1..N = products. */
export async function routesForChunk(id: number): Promise<SitemapEntry[]> {
  return id === 0 ? pageEntries() : productEntries(id);
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export function renderUrlset(entries: SitemapEntry[]): string {
  const body = entries
    .map((x) => `  <url><loc>${esc(x.loc)}</loc>${x.lastmod ? `<lastmod>${x.lastmod}</lastmod>` : ""}</url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

export async function indexXml(): Promise<string> {
  const [chunks, site] = await Promise.all([generateSitemaps(), getSiteConfig()]);
  const body = chunks
    .map(({ id }) => `  <sitemap><loc>${esc(`${site.domain}/sitemaps/${id}.xml`)}</loc></sitemap>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</sitemapindex>\n`;
}
