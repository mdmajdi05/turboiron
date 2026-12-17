import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const appDir = path.join(root, "src", "app");
const dataDir = path.join(root, "public", "data");
const errors = [];

async function readJson(name) {
  return JSON.parse(await fs.readFile(path.join(dataDir, name), "utf8"));
}

async function collectRoutes(directory, parent = "") {
  const output = [];
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      // Route groups do not contribute to the public URL.
      const segment = entry.name.startsWith("(") && entry.name.endsWith(")") ? "" : entry.name;
      output.push(...await collectRoutes(absolute, [parent, segment].filter(Boolean).join("/")));
    } else if (entry.isFile() && (entry.name === "page.tsx" || entry.name === "route.ts")) {
      const route = `/${parent}`.replace(/\/$/, "") || "/";
      output.push(route);
    }
  }
  return output;
}

const routePatterns = await collectRoutes(appDir);
function routeMatches(candidate) {
  const normalized = candidate.split(/[?#]/, 1)[0].replace(/\/$/, "") || "/";
  if (["/robots.txt", "/llms.txt", "/sitemap-index.xml"].includes(normalized)) return true;
  return routePatterns.some((pattern) => {
    const patternSegments = pattern.split("/").filter(Boolean);
    const candidateSegments = normalized.split("/").filter(Boolean);
    if (patternSegments.length !== candidateSegments.length) return false;
    return patternSegments.every((segment, index) =>
      (segment.startsWith("[") && segment.endsWith("]")) || segment === candidateSegments[index]
    );
  });
}

function checkRoute(label, href) {
  if (typeof href !== "string" || !href.startsWith("/")) {
    errors.push(`${label}: expected an internal path, received ${String(href)}`);
    return;
  }
  if (!routeMatches(href)) errors.push(`${label}: no matching Next.js page route for ${href}`);
}

const [navigation, footer, categories, brands, platforms, guides, searchIndex, featured, products] = await Promise.all([
  readJson("navigation.json"), readJson("footer-sitemap.json"), readJson("categories.json"),
  readJson("brands.json"), readJson("platforms.json"), readJson("guides.json"),
  readJson("search-index.json"), readJson("featured.json"), readJson("products.json"),
]);

for (const item of navigation) checkRoute(`Header link ${item.label}`, item.href);
for (const group of ["company", "catalogue", "support", "indexablePages"]) {
  for (const item of footer[group] ?? []) checkRoute(`Footer ${group} link ${item.label}`, item.href);
}

const slugs = [
  ["category", categories, "/categories"],
  ["brand", brands, "/brands"],
  ["platform", platforms, "/platforms"],
  ["guide", guides, "/blog"],
  ["part", searchIndex, "/parts"],
];
for (const [kind, records, base] of slugs) {
  const seen = new Set();
  for (const record of records) {
    const slug = String(record.slug ?? "").trim();
    if (!slug) { errors.push(`${kind}: missing slug on ${record.name ?? record.title ?? record.id ?? "unknown record"}`); continue; }
    if (seen.has(slug)) errors.push(`${kind}: duplicate slug ${slug}`);
    seen.add(slug);
    checkRoute(`${kind} detail ${slug}`, `${base}/${encodeURIComponent(slug)}`);
  }
}

// Validate literal and template-based internal hrefs in the UI source.
async function collectSourceFiles(directory) {
  const files = [];
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await collectSourceFiles(absolute));
    else if (entry.isFile() && /\.tsx?$/.test(entry.name)) files.push(absolute);
  }
  return files;
}
for (const sourceFile of [...await collectSourceFiles(path.join(root, "src", "app")), ...await collectSourceFiles(path.join(root, "src", "components"))]) {
  const source = await fs.readFile(sourceFile, "utf8");
  for (const match of source.matchAll(/\bhref\s*=\s*["'](\/[^"']+)["']/g)) {
    const href = match[1];
    if (href.startsWith("//")) continue;
    checkRoute(`${path.relative(root, sourceFile)} href`, href);
  }
  for (const match of source.matchAll(/\bhref\s*=\s*\{`(\/[^`]+)`\}/g)) {
    const href = match[1].replace(/\$\{[^}]+\}/g, ":dynamic");
    checkRoute(`${path.relative(root, sourceFile)} dynamic href`, href);
  }
}

// Card, search and legacy links must all converge on existing detail routes.
const partCard = await fs.readFile(path.join(root, "src/components/catalog/PartCard.tsx"), "utf8");
const globalSearch = await fs.readFile(path.join(root, "src/components/search/GlobalSearch.tsx"), "utf8");
const legacyProductRoute = await fs.readFile(path.join(root, "src/app/products/[slug]/page.tsx"), "utf8");
const filterSidebar = await fs.readFile(path.join(root, "src/components/catalog/ProductFilterSidebar.tsx"), "utf8");
const chatbot = await fs.readFile(path.join(root, "src/components/chat/ContactAssistantDock.tsx"), "utf8");
if (!partCard.includes("/parts/${part.slug")) errors.push("PartCard must link to the canonical /parts/[slug] route");
if (!globalSearch.includes("/parts/${part.slug}")) errors.push("Global search results must link to canonical /parts/[slug] routes");
if (!legacyProductRoute.includes("redirect(`/parts/")) errors.push("Legacy /products/[slug] route must redirect to /parts/[slug]");
if (chatbot.includes("/parts#catalog-search") && !filterSidebar.includes('id="catalog-search"')) errors.push("Chatbot Search Parts action points to a missing #catalog-search anchor");

// The footer links to the category directory; the HTML sitemap lists entity detail pages.
const footerSource = await fs.readFile(path.join(root, "src/components/layout/Footer.tsx"), "utf8");
if (!footerSource.includes("/categories/${item.slug}")) {
  errors.push("Footer is missing dynamic category route generation");
}

const sitemapSource = await fs.readFile(path.join(root, "src/app/sitemap/page.tsx"), "utf8");
for (const expected of [
  "/categories/${cat.slug}",
  "/brands/${brand.slug}",
  "/platforms/${plat.slug}",
  "/blog/${guide.slug}",
]) {
  if (!sitemapSource.includes(expected)) errors.push(`HTML sitemap is missing dynamic route generation for ${expected}`);
}

if (!Array.isArray(featured)) errors.push("featured.json must be an array");
else {
  const indexedIds = new Set(searchIndex.map((item) => item.id));
  const sourceProducts = new Map(products.map((item) => [item.id, item]));
  for (const id of featured) {
    const indexed = indexedIds.has(id);
    const sourceProduct = sourceProducts.get(id);
    if (!indexed) errors.push(`Featured part ID does not exist in search index: ${id}`);
    if (sourceProduct?.slug) checkRoute(`Featured product ${id}`, `/parts/${sourceProduct.slug}`);
    else if (!indexed) errors.push(`Featured product has no usable public detail reference: ${id}`);
  }
}

if (errors.length) {
  console.error(`Link check failed with ${errors.length} issue(s):\n- ${errors.slice(0, 80).join("\n- ")}`);
  process.exit(1);
}

console.log(`Link check passed: ${routePatterns.length} route patterns, ${navigation.length} header links, ${(footer.company?.length ?? 0) + (footer.catalogue?.length ?? 0) + (footer.support?.length ?? 0) + (footer.indexablePages?.length ?? 0)} footer links, ${categories.length} categories, ${brands.length} brands, ${platforms.length} platforms, ${guides.length} guides and ${searchIndex.length.toLocaleString("en-US")} part detail routes.`);
