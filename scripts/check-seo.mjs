import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = path.join(root, "public", "data");
const errors = [];
const readJson = async (name) => JSON.parse(await fs.readFile(path.join(dataDir, name), "utf8"));
const readSource = async (name) => fs.readFile(path.join(root, name), "utf8");
const exists = async (name) => { try { await fs.access(path.join(root, name)); return true; } catch { return false; } };

const [site, brands, categories, platforms, guides, faqs, nav, navigation] = await Promise.all([
  readJson("site.json"), readJson("brands.json"), readJson("categories.json"), readJson("platforms.json"),
  readJson("guides.json"), readJson("faqs.json"), readJson("nav.json"), readJson("navigation.json"),
]);
const checkUnique = (items, field, label) => {
  const seen = new Set();
  for (const item of items) {
    const value = String(item?.[field] ?? "");
    if (!value) errors.push(`${label} has a missing ${field}`);
    else if (seen.has(value)) errors.push(`${label} has duplicate ${field}: ${value}`);
    else seen.add(value);
    if (field === "slug" && value && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) errors.push(`${label} has invalid slug: ${value}`);
  }
};

checkUnique(brands, "slug", "Brands");
checkUnique(categories, "slug", "Categories");
checkUnique(platforms, "slug", "Platforms");
checkUnique(guides, "slug", "Guides");
if (brands.length === 0 || categories.length === 0 || platforms.length === 0 || guides.length === 0) errors.push("At least one brand, category, platform and guide is required");

const expectedFaqGroups = ["home", "default", "part", "brand", "category", "platform", "guide", "static", "faqPage"];
for (const group of expectedFaqGroups) {
  const items = faqs[group];
  const validCount = group === "home" ? Array.isArray(items) && items.length >= 8 && items.length <= 10
    : group === "faqPage" ? Array.isArray(items) && items.length >= 10 && items.length <= 16
    : Array.isArray(items) && items.length === 5;
  if (!validCount) errors.push(`FAQ group ${group} does not meet its required item count`);
}

const requiredFiles = [
  "products.json", "legacy-catalog.json", "brands.json", "categories.json", "nav.json", "faqs.json",
  "guides.json", "featured.json", "search-index.json", "platforms.json", "navigation.json", "site.json",
  "site-content.json", "parts",
];
for (const file of requiredFiles) if (!(await exists(path.join("public/data", file)))) errors.push(`Missing public/data/${file}`);

const llmsRoute = await readSource("src/app/llms.txt/route.ts");
const dataLoader = await readSource("src/lib/data.ts");
if (!llmsRoute.includes("getLlmsContent()") || !dataLoader.includes("export async function getLlmsContent()")) errors.push("The dynamic /llms.txt endpoint is missing");
for (const value of ["salesEmail", "generalEmail", "whatsappUrl", "address", "indexableBrands.map", "categories.map", "indexablePlatforms.map", 'getFAQs("faqPage")', "faqItems.flatMap"]) {
  if (!dataLoader.includes(value)) errors.push(`Dynamic llms.txt generation is missing ${value}`);
}
for (const bad of [/indexed part records/i, /legacy records/i, /source data/i, /catalogue generator/i, /part shards/i, /public\/data/i, /database/i]) {
  if (bad.test(dataLoader)) errors.push(`Dynamic llms.txt source contains internal wording: ${bad}`);
}

const metadataRoutes = [
  "src/app/page.tsx", "src/app/parts/page.tsx", "src/app/parts/[slug]/page.tsx",
  "src/app/categories/page.tsx", "src/app/categories/[slug]/page.tsx", "src/app/brands/page.tsx",
  "src/app/brands/[slug]/page.tsx", "src/app/platforms/page.tsx", "src/app/platforms/[slug]/page.tsx",
  "src/app/blog/page.tsx", "src/app/blog/[slug]/page.tsx", "src/app/about/page.tsx",
  "src/app/faq/page.tsx", "src/app/contact/page.tsx", "src/app/directory/page.tsx", "src/app/services/page.tsx",
  "src/app/sitemap/page.tsx",
];
for (const file of metadataRoutes) {
  const content = await readSource(file);
  if (!/export\s+(?:const\s+metadata|async\s+function\s+generateMetadata|function\s+generateMetadata)/.test(content)) errors.push(`${file} is missing page metadata`);
}
const seoHelper = await readSource("src/lib/seo.ts");
if (!seoHelper.includes("alternates:") || !seoHelper.includes("canonical")) errors.push("SEO helper does not set canonical URLs");
if (!seoHelper.includes("openGraph:")) errors.push("SEO helper does not set Open Graph metadata");
if (!seoHelper.includes("twitter:")) errors.push("SEO helper does not set Twitter metadata");
if (!seoHelper.includes("robots:")) errors.push("SEO helper does not set robots directives");
if (!seoHelper.includes('"max-image-preview": "large"') || !seoHelper.includes('"max-snippet": -1')) errors.push("SEO helper is missing snippet preview directives");
if (!(await exists("public/images/og-default.png"))) errors.push("A raster Open Graph preview image is missing");

const robots = await readSource("src/app/robots.ts");
if (!robots.includes("/api/")) errors.push("robots.ts must disallow API routes");
if (!robots.includes("/data/")) errors.push("robots.ts must disallow raw catalogue data files");
for (const bot of ["GPTBot", "OAI-SearchBot", "ClaudeBot", "PerplexityBot", "Google-Extended"]) {
  if (!robots.includes(bot)) errors.push(`robots.ts is missing ${bot}`);
}
const sitemap = await readSource("src/app/sitemap.ts");
const sitemapHelper = await readSource("src/lib/sitemap.ts");
const sitemapIndex = await readSource("src/app/sitemap-index.xml/route.ts");
const chunkSizeMatch = sitemapHelper.match(/SITEMAP_CHUNK\s*=\s*(\d[\d_]*)/);
const chunkSize = chunkSizeMatch ? Number(chunkSizeMatch[1].replace(/_/g, "")) : 0;
if (chunkSize !== 10000) errors.push("Sitemap product chunks must contain 10,000 URLs");
if (chunkSize > 50000) errors.push("Sitemap segment size should remain below Google's 50,000 URL limit");
if (!sitemapIndex.includes("generateSitemaps")) errors.push("Sitemap index route must reference the dynamic sitemap segments");
if (!sitemap.includes("routesForChunk") || !sitemapHelper.includes("seoIndexable") || !sitemapHelper.includes("partCount >= 3") || !sitemapHelper.includes("count >= 3")) errors.push("Sitemap must exclude thin product, brand and platform pages");
if (sitemapHelper.includes("lastModified:item.updatedAt") || sitemapHelper.includes("lastModified: item.updatedAt")) errors.push("Sitemap must not use unverified catalogue import timestamps as lastmod");

const schemaFiles = {
  Organization: "src/app/layout.tsx", WebSite: "src/app/layout.tsx", BreadcrumbList: "src/components/seo/Breadcrumbs.tsx",
  WebPage: "src/components/home/HomePage.tsx", AboutPage: "src/app/about/page.tsx", ContactPage: "src/app/contact/page.tsx",
  Product: "src/app/parts/[slug]/page.tsx", BlogPosting: "src/app/blog/[slug]/page.tsx",
  CollectionPage: "src/components/catalog/EntityLanding.tsx", HowTo: "src/components/home/HomePage.tsx",
};
for (const [schema, file] of Object.entries(schemaFiles)) {
  if (!(await readSource(file)).includes(schema)) errors.push(`${schema} structured data is missing from ${file}`);
}
const sourceFiles = [];
async function collect(directory) {
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) await collect(absolute);
    else if (/\.(tsx|ts)$/.test(entry.name)) sourceFiles.push(absolute);
  }
}
await collect(path.join(root, "src"));
for (const file of sourceFiles) {
  const content = await fs.readFile(file, "utf8");
  if (content.includes('"@type":"FAQPage"') || content.includes('"@type": "FAQPage"')) {
    errors.push(`${path.relative(root, file)} emits FAQPage rich-result schema; keep FAQs visible without unsupported rich-result markup`);
  }
}

const searchIndex = await readJson("search-index.json");
if (searchIndex.some((item) => typeof item.seoIndexable !== "boolean")) errors.push("Search index must include an SEO indexability flag on every part");
const platformCounts = platforms.filter((item) => Number.isInteger(item.partCount) && item.partCount >= 0);
if (platformCounts.length !== platforms.length) errors.push("Every platform must include a computed partCount");
const thinParts = searchIndex.filter((item) => !item.seoIndexable).length;
if (thinParts === 0 || thinParts === searchIndex.length) errors.push("SEO indexability gate did not separate informative and thin part pages");
const home = await readSource("src/components/home/HomePage.tsx");
const heroPosition = home.indexOf('<section className="hero">');
const marqueePosition = home.indexOf('<section className="brand-marquee-section"');
const valuePosition = home.indexOf('<section className="home-value-section"');
if (heroPosition < 0 || marqueePosition < 0 || valuePosition < 0 || !(heroPosition < marqueePosition && marqueePosition < valuePosition)) errors.push("Homepage brand animation must appear directly after the Hero and before the value strip");
const aboutPage = await readSource("src/app/about/page.tsx");
for (const phrase of ["55,973", "3,511", "52,462", "37 brands", "9 categories", "FSG categories", "catalogue facts", "indexed part records"]) {
  if (aboutPage.toLowerCase().includes(phrase.toLowerCase())) errors.push(`About page includes internal catalogue statistic: ${phrase}`);
}
if (!aboutPage.includes("getAboutContent()") || !aboutPage.includes("getIndustries()")) errors.push("About page must load editable copy and industries through the data layer");

if (navigation.length !== 7 || navigation.some((item, index) => item.label !== ["Home", "Parts & Products", "Categories", "Brands", "About", "Blog", "Contact"][index])) errors.push("Existing header navigation was unexpectedly changed");
if (!site.domain.startsWith("https://")) errors.push("Site domain must be an HTTPS URL");
const organizationSchema = await readSource("src/app/layout.tsx");
if (!organizationSchema.includes("#organization") || !organizationSchema.includes("/images/turboiron-logo.png")) errors.push("Organization schema must include a stable ID and the real TurboIron logo");
const productPage = await readSource("src/app/parts/[slug]/page.tsx");
if (!productPage.includes("noindex: !part.seoIndexable")) errors.push("Thin product pages must be noindex while remaining accessible");
if (!productPage.includes('brand: { "@type": "Brand"')) errors.push("Product schema must identify the actual brand with the Brand property");
if (productPage.includes("offers:")) errors.push("Product schema must not imply an online offer for this quote-led catalogue");
if (!site.contact.salesEmail || !site.contact.generalEmail || !site.contact.phone || !site.contact.address) errors.push("Verified company contact details are incomplete");

if (errors.length) {
  console.error(`SEO architecture check failed with ${errors.length} issue(s):\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log(`SEO architecture check passed: ${metadataRoutes.length} routes declare metadata, ${brands.length} manufacturers, ${categories.length} categories, ${platforms.length} platforms and ${guides.length} guides are validated.`);
console.log("Canonical, Open Graph, Twitter, robots, sitemap, schema, customer-facing content and FAQ checks passed.");
