import fs from "node:fs/promises";
import { createReadStream } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = path.join(root, "public", "data");
const readPublic = async (name) => JSON.parse(await fs.readFile(path.join(dataDir, name), "utf8"));
async function* streamJsonArray(filePath) {
  const stream = createReadStream(filePath, { encoding: "utf8", highWaterMark: 1024 * 1024 });
  let started = false, ended = false, depth = 0, inString = false, escaped = false, buffer = "";
  for await (const chunk of stream) {
    for (const char of chunk) {
      if (depth === 0) {
        if (!started) { if (/\s/.test(char)) continue; if (char !== "[") throw new Error(`Expected JSON array in ${path.basename(filePath)}`); started = true; continue; }
        if (ended) { if (!/\s/.test(char)) throw new Error(`Unexpected trailing data in ${path.basename(filePath)}`); continue; }
        if (/\s|,/.test(char)) continue;
        if (char === "]") { ended = true; continue; }
        if (char !== "{") throw new Error(`Expected object record in ${path.basename(filePath)}`);
        buffer = "{"; depth = 1; inString = false; escaped = false; continue;
      }
      buffer += char;
      if (inString) { if (escaped) escaped = false; else if (char === "\\") escaped = true; else if (char === '"') inString = false; }
      else { if (char === '"') inString = true; else if (char === "{" || char === "[") depth++; else if (char === "}" || char === "]") depth--; if (depth === 0) { yield JSON.parse(buffer); buffer = ""; } }
    }
  }
  if (!started || !ended || depth !== 0 || buffer) throw new Error(`Incomplete JSON array in ${path.basename(filePath)}`);
}
const [brands, nav, index, categories, meta, navigation] = await Promise.all([
  readPublic("brands.json"), readPublic("nav.json"), readPublic("search-index.json"),
  readPublic("categories.json"), readPublic("catalog-meta.json"), readPublic("navigation.json"),
]);
const errors = [];
const iconSource = await fs.readFile(path.join(root, "src", "components", "ui", "Icon.tsx"), "utf8");
const svgIconNames = new Set([...iconSource.matchAll(/^\s*(?:"([^"]+)"|([a-z0-9-]+))\s*:/gm)].map((match) => match[1] ?? match[2]));
const validIcons = new Set([
  "arrow-right", "arrow-up-right", "arrow-up", "search", "menu", "x", "chevron-down", "chevron-left", "chevron-right",
  "filter", "check", "check-circle", "shield-check", "shield", "file-search", "file-check", "file-text", "building-2", "phone", "mail",
  "message-circle", "external-link", "clock", "package", "clipboard", "wrench", "gauge", "loader", "send", "book-open", "map-pin",
  "plus", "minus", "settings", "gear", "download", "circle-help", "refresh", "factory", "layers", "bot", "list-filter", "activity", "zap", "bolt",
  "workflow", "scan-search", "database", "info", "radio", "truck", "turbine", "valve", "quote", "anchor", "badge-check", "chevron-up", "search-x",
  "cpu", "flame", "fuel", "hash", "pipette", "plane", "rotate", "sliders", "thermometer",
]);
async function validateIconFields(filePath, label) {
  const value = JSON.parse(await fs.readFile(filePath, "utf8"));
  const visit = (entry, pointer = "$" ) => {
    if (Array.isArray(entry)) entry.forEach((item, index) => visit(item, `${pointer}[${index}]`));
    else if (entry && typeof entry === "object") {
      for (const [key, child] of Object.entries(entry)) {
        if ((key === "icon" || key === "categoryIcon") && typeof child === "string") {
          if (!validIcons.has(child)) errors.push(`${label} ${pointer}.${key} is not an approved icon name: ${child}`);
          else if (!svgIconNames.has(child)) errors.push(`${label} ${pointer}.${key} has no inline SVG path: ${child}`);
        }
        visit(child, `${pointer}.${key}`);
      }
    }
  };
  visit(value);
}
try {
  await fs.access(path.join(root, "data"));
  errors.push("Duplicate data directory found outside public/data");
} catch {}
const requiredDataFiles = ["products.json", "legacy-catalog.json", "brands.json", "categories.json", "nav.json", "faqs.json", "guides.json", "featured.json", "search-index.json", "platforms.json", "navigation.json", "site.json", "site-content.json"];
for (const required of requiredDataFiles) {
  try { await fs.access(path.join(dataDir, required)); } catch { errors.push(`Missing public/data/${required}`); }
}
const llmsRoute = await fs.readFile(path.join(root, "src", "app", "llms.txt", "route.ts"), "utf8").catch(() => "");
const dataLoader = await fs.readFile(path.join(root, "src", "lib", "data.ts"), "utf8").catch(() => "");
if (!llmsRoute.includes("getLlmsContent()") || !dataLoader.includes("export async function getLlmsContent")) errors.push("Dynamic /llms.txt route must use the shared data loader");
const dataJsonFiles = [];
async function collectJsonFiles(directory, prefix = "") {
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const relative = path.join(prefix, entry.name);
    if (entry.isDirectory()) await collectJsonFiles(path.join(directory, entry.name), relative);
    else if (entry.isFile() && entry.name.endsWith(".json")) dataJsonFiles.push(relative);
  }
}
await collectJsonFiles(dataDir);
for (const filename of dataJsonFiles) await validateIconFields(path.join(dataDir, filename), filename);
const expectedNavigation = ["Home", "Parts & Products", "Categories", "Brands", "About", "Blog", "Contact"];
if (navigation.length !== expectedNavigation.length || navigation.some((item, i) => item.label !== expectedNavigation[i])) errors.push("Header navigation must contain exactly the seven approved items in their required order");
const sourceUrls = new Set();
for (const sourceFile of ["products.json", "legacy-catalog.json"]) {
  for await (const record of streamJsonArray(path.join(dataDir, sourceFile))) {
    if (record.url) {
      if (sourceUrls.has(record.url)) errors.push(`Duplicate source URL ${record.url}`);
      sourceUrls.add(record.url);
    }
  }
}
for (const filename of ["products.json", "legacy-catalog.json"]) {
  const serialized = await fs.readFile(path.join(dataDir, filename), "utf8");
  for (const forbidden of ["unitPrice", "quantityAvailable", "stockStatus", "certifications", "currency"]) {
    if (serialized.includes(`\"${forbidden}\"`)) errors.push(`${filename} exposes forbidden field ${forbidden}`);
  }
}
const brandNames = new Set(brands.map((item) => item.name));
const categoryNames = new Set(categories.map((item) => item.name));
const ids = new Set();
const slugs = new Set();
const urls = new Set();
const categoryCounts = new Map();
const brandCounts = new Map();
for (const item of index) {
  if (!item.id || !item.slug || !item.partNumber) errors.push(`Missing identifier on ${item.id || "unknown record"}`);
  if (typeof item.seoIndexable !== "boolean") errors.push(`Missing SEO indexability flag on ${item.slug || item.id}`);
  if (ids.has(item.id)) errors.push(`Duplicate ID ${item.id}`);
  if (slugs.has(item.slug)) errors.push(`Duplicate URL slug ${item.slug}`);
  ids.add(item.id); slugs.add(item.slug);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug)) errors.push(`Invalid slug ${item.slug}`);
  if (!brandNames.has(item.brandName)) errors.push(`Missing brand reference ${item.brandName} (${item.id})`);
  if (!categoryNames.has(item.categoryName)) errors.push(`Missing category reference ${item.categoryName} (${item.id})`);
  brandCounts.set(item.brandName, (brandCounts.get(item.brandName) ?? 0) + 1);
  categoryCounts.set(item.categoryName, (categoryCounts.get(item.categoryName) ?? 0) + 1);
}
if (Number(nav.total) !== index.length) errors.push(`nav.total ${nav.total} does not match catalogue ${index.length}`);
if (Number(meta.totalParts) !== index.length) errors.push(`catalog-meta total ${meta.totalParts} does not match search index ${index.length}`);
for (const brand of brands) {
  if (Number(brand.count) !== (brandCounts.get(brand.name) ?? 0)) errors.push(`Brand count mismatch: ${brand.name}`);
}
for (const category of nav.categories ?? []) {
  if (Number(category.count) !== (categoryCounts.get(category.name) ?? 0)) errors.push(`Primary category count mismatch: ${category.name}`);
}
const indexSerialized = JSON.stringify(index);
for (const forbidden of ["unitPrice", "quantityAvailable", "stockStatus", "certifications", "price", "quantity", "stock", "leadTime"]) {
  if (indexSerialized.includes(`\"${forbidden}\"`)) errors.push(`Search index exposes forbidden field ${forbidden}`);
}
const shardFiles = (await fs.readdir(path.join(dataDir, "parts"))).filter((name) => name.endsWith(".json")).sort();
let shardTotal = 0;
const indexBySlug = new Map(index.map((record) => [record.slug, record]));
const shardSlugs = new Set();
for (const shardFile of shardFiles) {
  const shardNumber = Number(shardFile.match(/part-(\d+)\.json$/)?.[1]);
  const records = await readPublic(path.join("parts", shardFile));
  if (records.length > 500) errors.push(`${shardFile} exceeds 500 records`);
  shardTotal += records.length;
  for (const record of records) {
    if (shardSlugs.has(record.slug)) errors.push(`Duplicate part slug across shards: ${record.slug}`);
    shardSlugs.add(record.slug);
    const indexed = indexBySlug.get(record.slug);
    if (!indexed) errors.push(`Shard record missing from search index: ${record.slug}`);
    else if (indexed.shard !== shardNumber) errors.push(`Shard pointer mismatch for ${record.slug}: index=${indexed.shard}, file=${shardNumber}`);
    else if (indexed.seoIndexable !== record.seoIndexable) errors.push(`SEO indexability mismatch for ${record.slug}`);
  }
  const serialized = JSON.stringify(records);
  for (const forbidden of ["unitPrice", "quantityAvailable", "stockStatus", "certifications", "price", "quantity", "stock", "leadTime"]) {
    if (serialized.includes(`\"${forbidden}\"`)) errors.push(`${shardFile} exposes forbidden field ${forbidden}`);
  }
}
if (shardTotal !== index.length) errors.push(`Shard count ${shardTotal} does not match index ${index.length}`);
if (shardSlugs.size !== index.length) errors.push(`Unique shard slug count ${shardSlugs.size} does not match index ${index.length}`);
const platformFile = await readPublic("platforms.json");
for (const platform of platformFile) {
  if (!Number.isInteger(platform.partCount) || platform.partCount < 0) errors.push(`Platform ${platform.slug} has an invalid partCount`);
}
if (errors.length) {
  console.error(`Validation failed with ${errors.length} error(s):\n- ${errors.slice(0, 80).join("\n- ")}`);
  process.exit(1);
}
console.log(`Data validation passed: ${index.length.toLocaleString("en-US")} parts, ${brands.length} brands, ${categories.length} categories, ${shardFiles.length} shards.`);
console.log(`SEO data quality flags validated across ${index.filter((item) => item.seoIndexable).length.toLocaleString("en-US")} indexable and ${index.filter((item) => !item.seoIndexable).length.toLocaleString("en-US")} noindex part records; platform counts are present.`);
