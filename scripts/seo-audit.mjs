import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = path.join(root, "public", "data");
const read = async (name) => JSON.parse(await fs.readFile(path.join(dataDir, name), "utf8"));
const source = async (name) => fs.readFile(path.join(root, name), "utf8");
const [site, searchIndex, brands, categories, platforms, guides, faqs, navigation, footer] = await Promise.all([
  read("site.json"), read("search-index.json"), read("brands.json"), read("categories.json"),
  read("platforms.json"), read("guides.json"), read("faqs.json"), read("navigation.json"), read("footer-sitemap.json"),
]);

const metadataRoutes = [
  "src/app/page.tsx", "src/app/parts/page.tsx", "src/app/parts/[slug]/page.tsx",
  "src/app/categories/page.tsx", "src/app/categories/[slug]/page.tsx", "src/app/brands/page.tsx",
  "src/app/brands/[slug]/page.tsx", "src/app/platforms/page.tsx", "src/app/platforms/[slug]/page.tsx",
  "src/app/blog/page.tsx", "src/app/blog/[slug]/page.tsx", "src/app/about/page.tsx",
  "src/app/faq/page.tsx", "src/app/contact/page.tsx", "src/app/directory/page.tsx", "src/app/services/page.tsx",
  "src/app/sitemap/page.tsx",
];
const routeErrors = [];
for (const route of metadataRoutes) {
  const file = await source(route);
  if (!/export\s+(?:const\s+metadata|async\s+function\s+generateMetadata|function\s+generateMetadata)/.test(file)) routeErrors.push(`${route}: no metadata export`);
}

const cleanTitle = (value, maximum = 48) => {
  const normalized = String(value).replace(/\s+/g, " ").trim();
  if (normalized.length <= maximum) return normalized;
  const clipped = normalized.slice(0, maximum - 1);
  const boundary = clipped.lastIndexOf(" ");
  return `${(boundary > maximum * 0.65 ? clipped.slice(0, boundary) : clipped).trim()}…`;
};
const collections = [
  ["Parts", searchIndex.filter((item) => item.seoIndexable).map((item) => cleanTitle(`${item.partNumber} ${item.brandName} Spare Part`))],
  ["Brands", brands.filter((item) => item.count >= 3).map((item) => cleanTitle(`${item.name} Industrial Spare Parts`))],
  ["Categories", categories.map((item) => cleanTitle(`${item.name} Industrial Spare Parts`))],
  ["Platforms", platforms.filter((item) => item.partCount >= 3).map((item) => cleanTitle(`${item.name} Spare Parts`))],
  ["Guides", guides.map((item) => cleanTitle(item.title))],
];
const duplicateTitles = [];
for (const [label, titles] of collections) {
  const counts = new Map();
  for (const title of titles) counts.set(title, (counts.get(title) ?? 0) + 1);
  for (const [title, count] of counts) if (count > 1) duplicateTitles.push(`${label}: ${title} (${count})`);
}

const staticHrefs = [...new Set([
  "/", ...navigation.map((item) => item.href), ...footer.company.map((item) => item.href),
  ...footer.catalogue.map((item) => item.href), ...footer.support.map((item) => item.href),
  ...(footer.indexablePages ?? []).map((item) => item.href),
])].filter((href) => href.startsWith("/") && !href.includes("?") && !href.includes("#"));
const indexableParts = searchIndex.filter((item) => item.seoIndexable);
const noindexParts = searchIndex.length - indexableParts.length;
const indexableBrands = brands.filter((item) => item.count >= 3);
const noindexBrands = brands.length - indexableBrands.length;
const indexablePlatforms = platforms.filter((item) => item.partCount >= 3);
const noindexPlatforms = platforms.length - indexablePlatforms.length;
const sitemapUrlCount = staticHrefs.length + indexableParts.length + indexableBrands.length + categories.length + indexablePlatforms.length + guides.length;
const descriptionLengthBins = { under40: 0, between40And79: 0, atLeast80: 0 };
const shardDirectory = path.join(dataDir, "parts");
for (const filename of (await fs.readdir(shardDirectory)).filter((name) => name.endsWith(".json"))) {
  const records = await read(path.join("parts", filename));
  for (const item of records) {
    const length = String(item.description ?? "").trim().length;
    if (length < 40) descriptionLengthBins.under40 += 1;
    else if (length < 80) descriptionLengthBins.between40And79 += 1;
    else descriptionLengthBins.atLeast80 += 1;
  }
}
const guidesWithDates = guides.filter((item) => item.publishedAt && !Number.isNaN(Date.parse(item.publishedAt))).length;
const sitemapSource = await source("src/app/sitemap.ts");
const sitemapHelper = await source("src/lib/sitemap.ts");
const sitemapIndexSource = await source("src/app/sitemap-index.xml/route.ts");
const sitemapSegmentsSource = await source("src/app/sitemaps/[id]/route.ts");
const robotsSource = await source("src/app/robots.ts");
const llmsSource = await source("src/lib/data.ts");
const sitemapChunkMatch = sitemapHelper.match(/SITEMAP_CHUNK\s*=\s*(\d[\d_]*)/);
const sitemapChunkSize = sitemapChunkMatch ? Number(sitemapChunkMatch[1].replace(/_/g, "")) : 0;
const sitemapChunkCount = sitemapChunkSize > 0 ? Math.max(1, Math.ceil(indexableParts.length / sitemapChunkSize)) : 0;
const sitemapCachePolicy = "s-maxage=3600, stale-while-revalidate=86400";
const checks = [
  ["route metadata exports", routeErrors.length === 0],
  ["unique dynamic title templates", duplicateTitles.length === 0],
  ["shared sitemap helper excludes thin part/brand/platform pages", sitemapHelper.includes("seoIndexable") && sitemapHelper.includes("partCount >= 3") && sitemapHelper.includes("count >= 3")],
  ["product sitemap chunks are 10,000 URLs and at most 50,000", sitemapChunkSize === 10000 && sitemapChunkSize <= 50000],
  ["Next.js sitemap route uses shared chunk generation", sitemapSource.includes("routesForChunk") && sitemapSource.includes("generateSitemaps")],
  ["sitemap index and segments use the same cache policy", sitemapIndexSource.includes(sitemapCachePolicy) && sitemapSegmentsSource.includes(sitemapCachePolicy)],
  ["robots.txt advertises the XML sitemap index", robotsSource.includes('sitemap: `${domain}/sitemap-index.xml`')],
  ["robots blocks API routes and raw catalogue JSON", robotsSource.includes("/api/") && robotsSource.includes("/data/")],
  ["llms overview has verified contact and curated public links", ["salesEmail", "generalEmail", "whatsappUrl", "indexableBrands.map", "indexablePlatforms.map"].every((term) => llmsSource.includes(term))],
  ["llms overview includes the public FAQ answers", llmsSource.includes('getFAQs("faqPage")') && Array.isArray(faqs.faqPage) && faqs.faqPage.length >= 10],
  ["product chunks cover all indexable parts", /indexableParts\s*\.slice\(start,\s*start\s*\+\s*SITEMAP_CHUNK\)/.test(sitemapHelper) && sitemapChunkCount === Math.max(1, Math.ceil(indexableParts.length / 10000))],
];

console.log("TURBOIRON SEO AUDIT (LOCAL SOURCE + DATA REVIEW)");
console.log("================================================");
console.log(`Website: ${site.domain}`);
console.log(`Metadata route templates reviewed: ${metadataRoutes.length}`);
console.log(`Part records: ${searchIndex.length.toLocaleString("en-US")} total; ${indexableParts.length.toLocaleString("en-US")} indexable; ${noindexParts.toLocaleString("en-US")} searchable but noindex`);
console.log(`Brands: ${brands.length} total; ${indexableBrands.length} indexable; ${noindexBrands} low-volume pages noindex`);
console.log(`Categories: ${categories.length} total; all included in sitemap`);
console.log(`Platforms: ${platforms.length} total; ${indexablePlatforms.length} indexable; ${noindexPlatforms} low-reference pages noindex`);
console.log(`Guides: ${guides.length} total; ${guidesWithDates} have verified publication dates`);
console.log(`FAQ answers included in llms.txt: ${faqs.faqPage.length}`);
console.log(`Estimated canonical sitemap URLs: ${sitemapUrlCount.toLocaleString("en-US")}`);
console.log(`Product sitemap chunks: ${sitemapChunkCount.toLocaleString("en-US")} × ${sitemapChunkSize.toLocaleString("en-US")} URLs max`);
console.log(`Part description lengths: <40 chars ${descriptionLengthBins.under40.toLocaleString("en-US")}; 40–79 chars ${descriptionLengthBins.between40And79.toLocaleString("en-US")}; >=80 chars ${descriptionLengthBins.atLeast80.toLocaleString("en-US")}`);
console.log("\nChecks:");
for (const [label, passed] of checks) console.log(`${passed ? "PASS" : "FAIL"} ${label}`);
if (routeErrors.length) console.log(`\nRoute issues:\n- ${routeErrors.join("\n- ")}`);
if (duplicateTitles.length) console.log(`\nDuplicate title templates:\n- ${duplicateTitles.join("\n- ")}`);
console.log("\nContent and measurement gaps:");
console.log("- Search volume and keyword difficulty are not available from connected keyword tools; no metrics are estimated as facts.");
console.log("- Google Search Console and GA4 account access is not connected; indexing, queries, clicks, impressions and RFQ conversion baselines require owner access.");
console.log("- Guide publication dates are blank in the source; no dates or authors are invented.");
console.log("- Many part descriptions are brief; noindex pages remain accessible/searchable and can be enriched with verified information before reconsidering indexing.");
console.log("- Live HTTP status, rendered metadata and production Core Web Vitals require deployment/browser or account-level testing.");

if (!checks.every(([, passed]) => passed) || routeErrors.length || duplicateTitles.length) process.exit(1);
