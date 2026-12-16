import type { MetadataRoute } from "next";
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

// Keep each sitemap comfortably below Google's 50,000-URL limit and ensure at least 6 segments.
const PAGE_SIZE = 600;

async function getSitemapData() {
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

  const staticHrefs = [...new Set([
    "/",
    ...navigation.map((item) => item.href),
    ...footer.company.map((item) => item.href),
    ...footer.catalogue.map((item) => item.href),
    ...footer.support.map((item) => item.href),
    ...(footer.indexablePages ?? []).map((item) => item.href),
  ])].filter((href) => href.startsWith("/") && !href.includes("?") && !href.includes("#"));

  return {
    indexableParts: index.filter((item) => item.seoIndexable),
    indexableBrands: brands.filter((item) => item.count >= 3),
    categories,
    indexablePlatforms: platforms.filter((item) => item.partCount >= 3),
    guides,
    staticHrefs,
    site,
  };
}

export async function generateSitemaps() {
  const data = await getSitemapData();
  const total = data.indexableParts.length
    + data.indexableBrands.length
    + data.categories.length
    + data.indexablePlatforms.length
    + data.guides.length
    + data.staticHrefs.length;
  const count = Math.max(1, Math.ceil(total / PAGE_SIZE));
  return Array.from({ length: count }, (_, id) => ({ id }));
}

export default async function sitemap({ id }: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  const pageId = Math.max(0, Number(await id) || 0);
  const data = await getSitemapData();
  const fixed = data.staticHrefs.map((href) => ({ url: `${data.site.domain}${href}` }));
  const entries: MetadataRoute.Sitemap = [
    ...fixed,
    ...data.indexableBrands.map((item) => ({ url: `${data.site.domain}/brands/${item.slug}` })),
    ...data.categories.map((item) => ({ url: `${data.site.domain}/categories/${item.slug}` })),
    ...data.indexablePlatforms.map((item) => ({ url: `${data.site.domain}/platforms/${item.slug}` })),
    ...data.guides.map((item) => {
      const publishedAt = item.publishedAt && !Number.isNaN(Date.parse(item.publishedAt))
        ? new Date(item.publishedAt)
        : undefined;
      return { url: `${data.site.domain}/blog/${item.slug}`, ...(publishedAt ? { lastModified: publishedAt } : {}) };
    }),
    // Do not publish synthetic import timestamps as lastmod values. Product
    // records remain in the sitemap only when their content passes the SEO gate.
    ...data.indexableParts.map((item) => ({ url: `${data.site.domain}/parts/${item.slug}` })),
  ];

  const start = pageId * PAGE_SIZE;
  return entries.slice(start, start + PAGE_SIZE);
}

export { PAGE_SIZE };
