import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import type {
  Brand,
  BrandGroup,
  AboutContent,
  CatalogMeta,
  Category,
  ChatQuickAction,
  FAQ,
  FaqSectionMeta,
  FooterSitemap,
  Guide,
  Industry,
  HomeContent,
  Platform,
  Part,
  SearchPart,
  SitemapItem,
  ServiceItem,
  SiteConfig,
  SiteContent,
} from "@/types";

/** The single server-side reader for every editable JSON/text data file. */
const publicData = path.join(process.cwd(), "public", "data");

async function readJson<T>(name: string): Promise<T> {
  const filePath = path.join(publicData, name);
  const contents = await fs.readFile(filePath, "utf8");
  return JSON.parse(contents) as T;
}

let brandsCache: Brand[] | null = null;
let navCache: Record<string, unknown> | null = null;
let categoriesCache: Category[] | null = null;
let platformsCache: Platform[] | null = null;
let guidesCache: Guide[] | null = null;
let faqsCache: Record<string, FAQ[]> | null = null;
let navigationCache: { label: string; href: string }[] | null = null;
let footerSitemapCache: FooterSitemap | null = null;
let featuredCache: string[] | null = null;
let featuredProductLinksCache: SitemapItem[] | null = null;
let searchIndexCache: SearchPart[] | null = null;
const partShardCache = new Map<number, Promise<Part[]>>();
const MAX_CACHED_PART_SHARDS = 16;
let llmsCache: string | null = null;
let siteConfigCache: SiteConfig | null = null;
let siteContentCache: SiteContent | null = null;
let catalogMetaCache: Awaited<ReturnType<typeof readCatalogMeta>> | null = null;

async function readCatalogMeta(): Promise<CatalogMeta> {
  return readJson<CatalogMeta>("catalog-meta.json");
}

export async function getBrands(): Promise<Brand[]> {
  if (!brandsCache) brandsCache = await readJson<Brand[]>("brands.json");
  return brandsCache;
}

export async function getNavData(): Promise<Record<string, unknown>> {
  if (!navCache) navCache = await readJson<Record<string, unknown>>("nav.json");
  return navCache;
}

export async function getIndustries(): Promise<Industry[]> {
  const nav = await getNavData();
  return Array.isArray(nav.industries)
    ? (nav.industries as Industry[]).map(({ id, name, slug, icon }) => ({ id, name, slug, icon }))
    : [];
}

export async function getCategories(): Promise<Category[]> {
  if (!categoriesCache) categoriesCache = await readJson<Category[]>("categories.json");
  return categoriesCache;
}

export async function getPlatforms(): Promise<Platform[]> {
  if (!platformsCache) platformsCache = await readJson<Platform[]>("platforms.json");
  return platformsCache;
}

export async function getGuides(): Promise<Guide[]> {
  if (!guidesCache) guidesCache = await readJson<Guide[]>("guides.json");
  return guidesCache;
}

export async function getFaqGroups(): Promise<Record<string, FAQ[]>> {
  if (!faqsCache) faqsCache = await readJson<Record<string, FAQ[]>>("faqs.json");
  return faqsCache;
}

export async function getFAQs(pageType: string, values: Record<string, string | number> = {}): Promise<FAQ[]> {
  const groups = await getFaqGroups();
  const selected = groups[pageType] ?? groups.default ?? [];
  return selected.map((item) => ({
    question: interpolate(item.question, values),
    answer: interpolate(item.answer, values),
  }));
}

function interpolate(template: string, values: Record<string, string | number>) {
  return template.replace(/\{\{([a-zA-Z0-9_]+)\}\}/g, (_match, key: string) => String(values[key] ?? ""));
}

export async function getNavigation(): Promise<{ label: string; href: string }[]> {
  if (!navigationCache) navigationCache = await readJson("navigation.json");
  return navigationCache!;
}

export async function getFooterSitemap(): Promise<FooterSitemap> {
  if (!footerSitemapCache) footerSitemapCache = await readJson<FooterSitemap>("footer-sitemap.json");
  return footerSitemapCache!;
}

export async function getFeaturedIds(): Promise<string[]> {
  if (!featuredCache) featuredCache = await readJson<string[]>("featured.json");
  return featuredCache!;
}

/** Build footer product links from the existing featured IDs and products JSON. */
export async function getFeaturedProductLinks(): Promise<SitemapItem[]> {
  if (featuredProductLinksCache) return featuredProductLinksCache;
  const [ids, products] = await Promise.all([
    getFeaturedIds(),
    readJson<Array<Record<string, unknown>>>("products.json"),
  ]);
  const byId = new Map(products.map((product) => [String(product.id ?? ""), product]));
  featuredProductLinksCache = ids.flatMap((id) => {
    const product = byId.get(id);
    const slug = typeof product?.slug === "string" ? product.slug.trim() : "";
    const titleValue = product?.displayTitle ?? product?.title ?? product?.name ?? product?.partNumber ?? id;
    const label = typeof titleValue === "string" ? titleValue.trim() : id;
    return slug && label ? [{ label, href: `/parts/${slug}` }] : [];
  });
  return featuredProductLinksCache;
}

export async function getLlmsContent(): Promise<string> {
  if (llmsCache !== null) return llmsCache;
  const [site, brands, categories, platforms, guides, faqItems] = await Promise.all([
    getSiteConfig(), getBrands(), getCategories(), getPlatforms(), getGuides(), getFAQs("faqPage"),
  ]);
  const links = [
    `- Home: ${site.domain}/`,
    `- Parts catalogue: ${site.domain}/parts`,
    `- Categories: ${site.domain}/categories`,
    `- Brands: ${site.domain}/brands`,
    `- Equipment platforms: ${site.domain}/platforms`,
    `- Guides: ${site.domain}/blog`,
    `- About: ${site.domain}/about`,
    `- FAQs: ${site.domain}/faq`,
    `- Contact: ${site.domain}/contact`,
    `- XML sitemap index: ${site.domain}/sitemap-index.xml`,
  ];
  const indexableBrands = brands.filter((brand) => brand.count >= 3);
  const indexablePlatforms = platforms.filter((platform) => platform.partCount >= 3);
  llmsCache = [
    "# TurboIron",
    "",
    "> TurboIron supports industrial buyers, maintenance teams and service companies with quote-led sourcing enquiries for gas turbine and industrial spare parts.",
    "",
    "## What customers can do",
    "- Search by OEM part number, manufacturer, NSN, CAGE code, equipment platform or description.",
    "- Review part identifiers and available component descriptions.",
    "- Request quotations for individual parts or multi-OEM bills of materials.",
    "- Share equipment context, quantity, requested condition, destination and document requirements.",
    "",
    "## Important pages",
    ...links,
    "",
    "## Component categories",
    ...categories.map((category) => `- [${category.name}](${site.domain}/categories/${category.slug}): ${category.description}`),
    "",
    "## Manufacturers and brands",
    ...indexableBrands.map((brand) => `- [${brand.name}](${site.domain}/brands/${brand.slug}): ${brand.description}`),
    "",
    "## Equipment platforms",
    ...indexablePlatforms.map((platform) => `- [${platform.name}](${site.domain}/platforms/${platform.slug}): ${platform.description}`),
    "",
    "## Guides",
    ...guides.map((guide) => `- [${guide.title}](${site.domain}/blog/${guide.slug}): ${guide.excerpt}`),
    "",
    "## Frequently asked questions",
    ...faqItems.flatMap((item) => [`### ${item.question}`, item.answer, ""]),
    "## Contact",
    `- Sales enquiries: ${site.contact.salesEmail}`,
    `- General enquiries: ${site.contact.generalEmail}`,
    `- Phone: ${site.contact.phone}`,
    `- WhatsApp: ${site.contact.whatsappUrl}`,
    `- Address: ${site.contact.address}`,
    "",
    "## Requesting a quotation",
    "Use Request Quote on a part page or contact the sales team with the part number, manufacturer, quantity and equipment application details. Add NSN, CAGE, drawing references, requested condition, documents and destination where applicable.",
    "Part identity, compatibility, condition, availability, documentation, lead time and commercial terms are confirmed for the individual requirement by quote.",
    "",
    "## Assistant information",
    "The TurboIron parts assistant helps users navigate public website information and identify relevant part references. It does not provide unverified technical specifications, public prices, live stock or delivery promises.",
    "",
    "Manufacturer names are used to identify part references and equipment context. Their appearance does not imply OEM authorisation or affiliation.",
    "",
    "This file is a human- and machine-readable overview of selected public resources. The XML sitemap remains the authoritative list of submitted public URLs. This file does not guarantee crawling, indexing or AI citations.",
  ].join("\n");
  return llmsCache;
}

export async function getSearchIndex(): Promise<SearchPart[]> {
  if (!searchIndexCache) searchIndexCache = await readJson<SearchPart[]>("search-index.json");
  return searchIndexCache!;
}

export async function getGroups(): Promise<BrandGroup[]> {
  const [nav, brands] = await Promise.all([getNavData(), getBrands()]);
  const groups = Array.isArray(nav.groups) ? (nav.groups as { name: string; slug: string; description?: string; icon?: import("@/types").IconName }[]) : [];
  return groups.map((group) => ({
    ...group,
    brands: brands.filter((brand) => brand.group === group.name).sort((a, b) => a.name.localeCompare(b.name)),
  }));
}

export async function getCatalogMeta(): Promise<CatalogMeta> {
  if (!catalogMetaCache) catalogMetaCache = await readCatalogMeta();
  return catalogMetaCache;
}

export async function getSiteConfig(): Promise<SiteConfig> {
  if (!siteConfigCache) siteConfigCache = await readJson<SiteConfig>("site.json");
  return siteConfigCache;
}

export async function getSiteContent(): Promise<SiteContent> {
  if (!siteContentCache) siteContentCache = await readJson<SiteContent>("site-content.json");
  return siteContentCache;
}

export async function getHomeContent(): Promise<HomeContent> {
  return (await getSiteContent()).home;
}

export async function getAboutContent(): Promise<AboutContent> {
  return (await getSiteContent()).about;
}

export async function getServices(): Promise<ServiceItem[]> {
  return (await getSiteContent()).services;
}

export async function getFaqSections(): Promise<FaqSectionMeta[]> {
  return (await getSiteContent()).faqSections;
}

export async function getChatQuickActions(): Promise<ChatQuickAction[]> {
  return (await getSiteContent()).chatQuickActions;
}

export async function getPartFromShard(shard: number, slug: string): Promise<Part | null> {
  if (!Number.isInteger(shard) || shard < 0 || shard > 999) return null;
  const normalizedSlug = normalizePartLookupValue(slug);
  if (!normalizedSlug) return null;

  let shardPromise = partShardCache.get(shard);
  if (!shardPromise) {
    const file = path.join(publicData, "parts", `part-${String(shard).padStart(3, "0")}.json`);
    shardPromise = readJsonByPath<Part[]>(file).then((records) => {
      if (!Array.isArray(records)) throw new Error(`Invalid catalogue shard: part-${String(shard).padStart(3, "0")}.json`);
      return records;
    });
    partShardCache.set(shard, shardPromise);
    // Keep a small LRU-style cache so detail views do not grow server memory
    // without bound as users browse across the full catalogue.
    if (partShardCache.size > MAX_CACHED_PART_SHARDS) {
      const oldestShard = partShardCache.keys().next().value;
      if (oldestShard !== undefined && oldestShard !== shard) partShardCache.delete(oldestShard);
    }
    // Do not retain a failed promise; a transient read error can be retried.
    void shardPromise.catch(() => {
      if (partShardCache.get(shard) === shardPromise) partShardCache.delete(shard);
    });
  }

  try {
    const records = await shardPromise;
    return records.find((part) => normalizePartLookupValue(part.slug) === normalizedSlug) ?? null;
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") return null;
    throw error;
  }
}

function normalizePartLookupValue(value: string): string {
  return String(value ?? "")
    .normalize("NFKC")
    .trim()
    .replace(/\.html?$/i, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

async function readJsonByPath<T>(filePath: string): Promise<T> {
  return JSON.parse(await fs.readFile(filePath, "utf8")) as T;
}

export function clearDataCachesForTests() {
  brandsCache = null;
  navCache = null;
  categoriesCache = null;
  platformsCache = null;
  guidesCache = null;
  faqsCache = null;
  navigationCache = null;
  footerSitemapCache = null;
  featuredCache = null;
  featuredProductLinksCache = null;
  searchIndexCache = null;
  partShardCache.clear();
  llmsCache = null;
  siteConfigCache = null;
  siteContentCache = null;
  catalogMetaCache = null;
}
