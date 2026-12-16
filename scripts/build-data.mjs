import fs from "node:fs/promises";
import { createReadStream } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = path.join(ROOT, "public", "data");
const PARTS_DIR = path.join(DATA, "parts");
const SHARD_SIZE = 500;
const SOURCE_PART_FILES = ["products.json", "legacy-catalog.json"];

async function readSource(name) {
  return JSON.parse(await fs.readFile(path.join(DATA, name), "utf8"));
}
async function readPublic(name) {
  return JSON.parse(await fs.readFile(path.join(DATA, name), "utf8"));
}
async function writePublic(name, value) {
  const target = path.join(DATA, name);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, `${JSON.stringify(value)}\n`, "utf8");
}

/**
 * Streams a top-level JSON array containing objects. Only one object at a time
 * is buffered and parsed; the full legacy-catalog.json file is never loaded
 * into process memory. This preserves the user's original source file format.
 *
 * Optimized: scans with charCodeAt and slices substrings per record instead of
 * concatenating character by character and running regex tests per character.
 */
async function* streamJsonArray(filePath) {
  const stream = createReadStream(filePath, { encoding: "utf8", highWaterMark: 4 * 1024 * 1024 });
  const name = path.basename(filePath);
  let started = false, ended = false, depth = 0, inString = false, escaped = false;
  let pending = "";

  for await (const chunk of stream) {
    const n = chunk.length;
    let i = 0;
    let recStart = depth > 0 ? 0 : -1;
    while (i < n) {
      const c = chunk.charCodeAt(i);
      if (depth === 0) {
        // whitespace (space, \n, \r, \t) and UTF-8 BOM
        if (c === 32 || c === 10 || c === 13 || c === 9 || c === 0xfeff) { i++; continue; }
        if (!started) {
          if (c !== 91) throw new Error(`Expected a JSON array at the start of ${name}`);
          started = true; i++; continue;
        }
        if (ended) throw new Error(`Unexpected trailing data in ${name}`);
        if (c === 44) { i++; continue; }
        if (c === 93) { ended = true; i++; continue; }
        if (c !== 123) throw new Error(`Expected an object record in ${name}`);
        depth = 1; inString = false; escaped = false; recStart = i; i++;
        continue;
      }
      if (inString) {
        if (escaped) escaped = false;
        else if (c === 92) escaped = true;
        else if (c === 34) inString = false;
      } else if (c === 34) {
        inString = true;
      } else if (c === 123 || c === 91) {
        depth++;
      } else if (c === 125 || c === 93) {
        depth--;
        if (depth === 0) {
          const text = pending + chunk.slice(recStart, i + 1);
          pending = "";
          let record;
          try { record = JSON.parse(text); }
          catch { throw new Error(`Invalid JSON object in ${name}`); }
          recStart = -1;
          yield record;
        }
      }
      i++;
    }
    if (depth > 0) pending += chunk.slice(recStart);
  }
  if (!started || !ended || depth !== 0 || pending) {
    throw new Error(`Incomplete JSON array in ${name}`);
  }
}

function slugify(value) {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}
function publicText(value) {
  return String(value ?? "")
    // Do not turn a legacy supplier verification statement into a new TurboIron claim.
    .replace(/,?\s*sourced and verified by (?:AGO Aviation|TurboIron)\.?/gi, "")
    .replace(/Pre-inspected, fully documented, and ready to ship within 24 hours\.?/gi, "")
    .replace(/High-demand turbine parts available for immediate dispatch\.?/gi, "Turbine parts for urgent sourcing requirements.")
    .replace(/AGO Aviation/gi, "TurboIron")
    .replace(/aeroturbinespare\.com/gi, "turboiron.com")
    .replace(/agoaviation\.com/gi, "turboiron.com")
    .replace(/\s+/g, " ")
    .replace(/\s+\./g, ".")
    .trim();
}
function normalize(value) {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}
function shortText(value, max = 320) {
  const text = publicText(value);
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}
function safeSpecs(specifications) {
  if (!specifications || typeof specifications !== "object" || Array.isArray(specifications)) return {};
  return Object.fromEntries(Object.entries(specifications).filter(([key, value]) => {
    if (/price|stock|quantity|availability|lead.?time|certification|certificate|coc|release/i.test(key)) return false;
    return ["string", "number", "boolean"].includes(typeof value) && String(value).length <= 180;
  }));
}
function categoryIconName(name) {
  const value = normalize(name);
  if (value.includes("turbine")) return "turbine";
  if (value.includes("compressor") || value.includes("pump")) return "settings";
  if (value.includes("valve") || value.includes("actuator")) return "valve";
  if (value.includes("automation") || value.includes("control")) return "cpu";
  if (value.includes("instrument")) return "gauge";
  if (value.includes("electrical") || value.includes("motor")) return "zap";
  if (value.includes("mechanical") || value.includes("transmission") || value.includes("bearing")) return "gear";
  if (value.includes("seal") || value.includes("filter") || value.includes("consumable")) return "shield-check";
  if (value.includes("piping") || value.includes("fitting")) return "workflow";
  return "package";
}
function normalizePlatformIcon(value) {
  const aliases = {
    badgecheck: "badge-check", cog: "gear", plane: "turbine", fuel: "gauge", flame: "activity",
    tool: "wrench", circle: "gauge", crosshair: "scan-search", sun: "activity", ship: "anchor",
  };
  return aliases[String(value || "").toLowerCase()] || String(value || "package");
}

function brandIconName(group) {
  const icons = {
    "Turbines & Power Generation": "turbine",
    "Rotating Equipment": "gear",
    "Automation & Controls": "cpu",
    "Instrumentation & Monitoring": "gauge",
    "Electrical & Motors": "zap",
    "Valves & Flow Control": "valve",
  };
  return icons[group] || "factory";
}

function iconForCategory(slug) {
  const icons = {
    "turbine-parts": '<path d="M50 12c7 14 9 24 5 34-3 8-10 14-19 17 4-13 5-23 2-32 2-8 6-14 12-19Z"/><path d="M52 49c12 3 20 8 24 17-13-1-23 1-31 7-8-1-15-4-21-9 13-3 22-8 28-15Z"/><circle cx="50" cy="50" r="5"/>',
    "compressors-pumps": '<circle cx="50" cy="50" r="25"/><circle cx="50" cy="50" r="8"/><path d="M50 25v17m25 8H58m-8 25V58m-25-8h17"/>',
    "valves-actuators": '<path d="M18 50h64M50 18v64M30 30l20 20-20 20M70 30 50 50l20 20"/><circle cx="50" cy="50" r="5"/>',
    "automation-controls": '<rect x="24" y="24" width="52" height="52" rx="5"/><path d="M35 35h10v10H35zm20 0h10v10H55zm-20 20h10v10H35zm20 20h10V55H55zM50 14v10m0 52v10M14 50h10m52 0h10"/>',
    instrumentation: '<circle cx="50" cy="50" r="27"/><path d="m50 50 15-16M35 62h30M50 23v-7"/><circle cx="50" cy="50" r="4"/>',
    "electrical-motors": '<circle cx="50" cy="50" r="28"/><circle cx="50" cy="50" r="12"/><path d="M50 22v16m0 24v16M22 50h16m24 0h16M30 30l11 11m18 18 11 11m0-40L59 41M41 59 30 70"/>',
    "mechanical-transmission-bearings": '<circle cx="50" cy="50" r="28"/><circle cx="50" cy="50" r="12"/><circle cx="50" cy="50" r="4"/><path d="M50 12v10m0 56v10M12 50h10m56 0h10M23 23l7 7m40 40 7 7m0-54-7 7M30 70l-7 7"/>',
    "seals-filters": '<path d="M26 20h48L58 46v27l-16 8V46L26 20Z"/><path d="M35 31h30m-23 10h16"/>',
    "piping-fittings": '<path d="M25 25v23a10 10 0 0 0 10 10h30a10 10 0 0 0 10-10V25"/><path d="M18 18h14v14H18zm50 0h14v14H68zM43 58h14v22H43z"/>',
  };
  return icons[slug] ?? '<rect x="24" y="24" width="52" height="52" rx="4"/><path d="M35 42h30M35 52h30M35 62h18"/>';
}

const [brands, nav, featured] = await Promise.all([
  readSource("brands.json"),
  readSource("nav.json"),
  readPublic("featured.json"),
]);
const brandByName = new Map(brands.map((brand) => [brand.name, brand]));
const primaryCategories = new Map((nav.categories ?? []).map((category) => [category.name, category]));
const siteCategories = nav.siteCategories ?? [];

// Pass 1: count and validate metadata without retaining part records in memory.
console.log("Pass 1: scanning source files...");
const categoryCounts = new Map();
const actualBrandCounts = new Map(brands.map((brand) => [brand.name, 0]));
const sourceUrls = new Set();
const longDescriptionFrequencies = new Map();
let sourceTotal = 0;
let totalProductParts = 0;
let totalLegacyParts = 0;
for (const sourceFile of SOURCE_PART_FILES) {
  for await (const record of streamJsonArray(path.join(DATA, sourceFile))) {
    sourceTotal += 1;
    if (sourceTotal % 20000 === 0) console.log(`  pass 1: ${sourceTotal.toLocaleString("en-US")} records...`);
    if (sourceFile === "products.json") totalProductParts += 1;
    else totalLegacyParts += 1;
    const brandName = String(record.brand || record.manufacturer || "Unknown").trim();
    const categoryName = String(record.categoryName || record.category || "Uncategorised").trim();
    categoryCounts.set(categoryName, (categoryCounts.get(categoryName) ?? 0) + 1);
    if (actualBrandCounts.has(brandName)) actualBrandCounts.set(brandName, actualBrandCounts.get(brandName) + 1);
    const publicDescription = shortText(record.recordDescription || record.description || record.shortDescription || "");
    if (publicDescription.length >= 80) {
      const descriptionKey = publicDescription.toLowerCase().replace(/\s+/g, " ").trim();
      longDescriptionFrequencies.set(descriptionKey, (longDescriptionFrequencies.get(descriptionKey) ?? 0) + 1);
    }
    if (record.url) {
      if (sourceUrls.has(record.url)) throw new Error(`Duplicate source URL: ${record.url}`);
      sourceUrls.add(record.url);
    }
  }
}
console.log(`Pass 1 done: ${sourceTotal.toLocaleString("en-US")} records.`);
if (Number(nav.total) !== sourceTotal) throw new Error(`Catalog count mismatch: nav.total=${nav.total}, actual=${sourceTotal}`);
for (const brand of brands) {
  const actual = actualBrandCounts.get(brand.name) ?? 0;
  if (Number(brand.count) !== actual) throw new Error(`Brand count mismatch for ${brand.name}: JSON=${brand.count}, actual=${actual}`);
}
for (const category of nav.categories ?? []) {
  const actual = categoryCounts.get(category.name) ?? 0;
  if (Number(category.count) !== actual) throw new Error(`Primary category count mismatch for ${category.name}: JSON=${category.count}, actual=${actual}`);
}

const platformRows = siteCategories.map((item) => ({
  id: item.id,
  name: item.name,
  slug: item.slug,
  group: item.group || "",
  description: publicText(item.description || ""),
  icon: normalizePlatformIcon(item.icon),
  partCount: 0,
})).filter((item) => item.slug && item.name);
// Precompute normalized platform names/slugs once instead of per record.
const platformMatchers = platformRows.map((p) => ({ p, name: normalize(p.name), slug: normalize(p.slug) }));

const categories = [...categoryCounts.entries()].map(([name, count]) => {
  const primary = primaryCategories.get(name);
  const supplied = (nav.siteCategories ?? []).find((item) => item.name === name);
  const partCategory = (nav.partCategories ?? []).find((item) => item.name === name);
  return {
    name,
    slug: primary?.slug || supplied?.slug || partCategory?.slug || slugify(name),
    description: publicText(primary?.description || supplied?.description || partCategory?.description || ""),
    count,
    isPrimary: Boolean(primary),
    icon: categoryIconName(name),
  };
}).sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.name.localeCompare(b.name));
const categoryByName = new Map(categories.map((category) => [category.name, category]));
const categorySlugCounts = new Map();
for (const category of categories) categorySlugCounts.set(category.slug, (categorySlugCounts.get(category.slug) ?? 0) + 1);
if ([...categorySlugCounts.values()].some((count) => count > 1)) throw new Error("Category slug collision detected. Resolve it in nav.json or source categories before building.");

// Pass 2: transform one source record at a time, flush each 500-record shard,
// and append compact search entries to disk (buffered per shard).
console.log("Pass 2: building shards and search index...");
await fs.rm(PARTS_DIR, { recursive: true, force: true });
await fs.mkdir(PARTS_DIR, { recursive: true });
await fs.mkdir(DATA, { recursive: true });
const searchIndexPath = path.join(DATA, "search-index.json");
const searchIndexHandle = await fs.open(searchIndexPath, "w");
await searchIndexHandle.write("[\n");
const ids = new Set();
const slugs = new Set();
const featuredIds = new Set(Array.isArray(featured) ? featured : featured.ids ?? []);
const featuredFound = new Set();
let currentShard = [];
let searchBuffer = [];
let processed = 0;
let indexablePartCount = 0;
let firstSearchIndexEntry = true;
let shardCount = 0;

async function flushShard() {
  if (!currentShard.length) return;
  const filename = `part-${String(shardCount).padStart(3, "0")}.json`;
  await writePublic(path.join("parts", filename), currentShard);
  currentShard = [];
  shardCount += 1;
  if (searchBuffer.length) {
    await searchIndexHandle.write(`${firstSearchIndexEntry ? "" : ",\n"}${searchBuffer.join(",\n")}`);
    firstSearchIndexEntry = false;
    searchBuffer = [];
  }
}

for (const sourceFile of SOURCE_PART_FILES) {
  for await (const record of streamJsonArray(path.join(DATA, sourceFile))) {
    const source = sourceFile === "legacy-catalog.json" ? "legacy" : "products";
    const brandName = String(record.brand || record.manufacturer || "Unknown").trim();
    const brand = brandByName.get(brandName);
    const categoryName = String(record.categoryName || record.category || "Uncategorised").trim();
    const category = categoryByName.get(categoryName);
    const id = String(record.id || "").trim();
    const slug = String(record.slug || "").trim();
    const partNumber = String(record.partNumber || record.part || record.sku || id).trim();
    const title = publicText(record.displayTitle || record.shortDescription || record.title || record.name || partNumber);
    const description = shortText(record.recordDescription || record.description || record.shortDescription || "");
    const aliases = Array.isArray(record.aliases) ? record.aliases.map((item) => String(item)) : [];
    const tags = Array.isArray(record.tags) ? record.tags.map((item) => String(item)) : [];
    const typeSlug = String(record.typeSlug || "").trim();
    const type = publicText(record.type || "");
    const updatedAt = String(record.updatedAt || record.createdAt || "");
    const nsn = String(record.nsn || "").trim();
    const cage = String(record.cage || "").trim();

    if (!id || !slug || !partNumber) throw new Error(`Missing required identifier at ${id || "record without id"}`);
    if (ids.has(id)) throw new Error(`Duplicate part id: ${id}`);
    if (slugs.has(slug)) throw new Error(`Duplicate part slug: ${slug}`);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error(`Invalid part slug: ${slug}`);
    if (!brand) throw new Error(`Missing brand reference: ${brandName} (${id})`);
    if (!category) throw new Error(`Missing category reference: ${categoryName} (${id})`);
    ids.add(id); slugs.add(slug);
    if (featuredIds.has(id)) featuredFound.add(id);

    const searchable = normalize([
      partNumber, id, slug, record.name, title, description, brandName, categoryName, type, typeSlug,
      nsn, cage, record.fsg, record.fsc, ...aliases, ...tags,
    ].join(" ")).slice(0, 320);
    const specs = safeSpecs(record.specifications);
    const usefulSpecCount = Object.values(specs).filter((value) => String(value).trim().length > 0).length;
    const descriptionFrequency = description.length >= 80
      ? (longDescriptionFrequencies.get(description.toLowerCase().replace(/\s+/g, " ").trim()) ?? 0)
      : 0;
    // Only publish product detail URLs to search engines when the record has
    // enough distinct information to be useful. Thin records remain searchable
    // and quotable on the site but are marked noindex until enriched.
    const seoIndexable = (description.length >= 80 && descriptionFrequency <= 3)
      || usefulSpecCount >= 2
      || Boolean(nsn && cage);
    if (seoIndexable) indexablePartCount += 1;
    for (const { p, name, slug: pSlug } of platformMatchers) {
      if ((name && searchable.includes(name)) || (pSlug && searchable.includes(pSlug))) p.partCount += 1;
    }
    const part = {
      id, slug, partNumber, title, description, seoIndexable,
      brandName, brandSlug: brand.slug,
      categoryName, categorySlug: category.slug, categoryIcon: category.icon,
      sourceCategorySlug: String(record.categorySlug || ""),
      taxonomySlugs: [...new Set([typeSlug, String(record.categorySlug || ""), record.fsg ? `fsg-${record.fsg}` : "", record.fsc ? `fsc-${record.fsc}` : ""].filter(Boolean))],
      tags, aliases, type, typeSlug,
      nsn: nsn || undefined, cage: cage || undefined,
      fsg: String(record.fsg || "") || undefined, fsc: String(record.fsc || "") || undefined,
      specs,
      isLegacy: source === "legacy" || Boolean(record.isLegacy),
      source, updatedAt, availabilityStatus: "Quote-based sourcing",
    };
    currentShard.push(part);
    const shardNumber = Math.floor(processed / SHARD_SIZE);
    const searchEntry = {
      id, slug, partNumber, title: shortText(title, 150), brandName, brandSlug: brand.slug,
      categoryName, categorySlug: category.slug, categoryIcon: category.icon, typeSlug, updatedAt,
      nsn: nsn || undefined, cage: cage || undefined, shard: shardNumber, searchText: searchable, seoIndexable,
    };
    searchBuffer.push(JSON.stringify(searchEntry));
    processed += 1;
    if (processed % 20000 === 0) console.log(`  pass 2: ${processed.toLocaleString("en-US")} records...`);
    if (currentShard.length >= SHARD_SIZE) await flushShard();
  }
}
await flushShard();
await searchIndexHandle.write("\n]\n");
await searchIndexHandle.close();
if (processed !== sourceTotal) throw new Error(`Second-pass record count mismatch: expected ${sourceTotal}, processed ${processed}`);

const publicBrands = brands.map((brand) => ({ ...brand, icon: !brand.icon || brand.icon === "factory" ? brandIconName(brand.group) : brand.icon, description: `Browse component references associated with ${brand.name} for industrial and turbine equipment. Check the full part number and equipment application when requesting a quotation.` }));
await writePublic("brands.json", publicBrands);
await writePublic("categories.json", categories);
await writePublic("platforms.json", platformRows);
await writePublic("catalog-meta.json", {
  totalParts: processed,
  totalProductParts,
  totalLegacyParts,
  totalBrands: brands.length,
  totalPrimaryCategories: (nav.categories ?? []).length,
  totalCategories: categories.length,
  totalFsgCategories: (nav.fsgCategories ?? []).length,
  totalIndustries: (nav.industries ?? []).length,
  totalProductCategories: (nav.productCategories ?? []).length,
  totalPartCategories: (nav.partCategories ?? []).length,
  totalSiteCategories: (nav.siteCategories ?? []).length,
  totalPlatforms: platformRows.length,
  indexableParts: indexablePartCount,
  noindexParts: processed - indexablePartCount,
  indexablePlatforms: platformRows.filter((item) => item.partCount >= 3).length,
  noindexPlatforms: platformRows.filter((item) => item.partCount < 3).length,
  indexableBrands: brands.filter((brand) => Number(brand.count) >= 3).length,
  noindexBrands: brands.filter((brand) => Number(brand.count) < 3).length,
  totalBrandGroups: (nav.groups ?? []).length,
  shardSize: SHARD_SIZE,
  shardCount,
  builtAt: new Date().toISOString(),
  sources: SOURCE_PART_FILES.concat(["brands.json", "nav.json"]),
});

await fs.mkdir(path.join(ROOT, "public", "images"), { recursive: true });
for (const category of categories) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="${category.name.replace(/[<&>\"]/g, "")} placeholder"><rect width="100" height="100" rx="12" fill="#F2F5FA"/><g fill="none" stroke="#60748F" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${iconForCategory(category.slug)}</g><path d="M14 86h72" stroke="#D4DDE8" stroke-width="1.5"/></svg>`;
  await fs.writeFile(path.join(ROOT, "public", "images", `placeholder-${category.slug}.svg`), svg, "utf8");
}

console.log(`Built ${processed.toLocaleString("en-US")} parts into ${shardCount} shards (${SHARD_SIZE} max per shard).`);
console.log(`Brands: ${brands.length}; primary categories: ${(nav.categories ?? []).length}; complete filter categories: ${categories.length}.`);
console.log(`SEO indexability: ${indexablePartCount.toLocaleString("en-US")} parts indexable; ${(processed - indexablePartCount).toLocaleString("en-US")} thin part pages remain searchable but noindex.`);
console.log(`Platforms: ${platformRows.filter((item) => item.partCount >= 3).length} with at least 3 matching references; ${platformRows.filter((item) => item.partCount < 3).length} are noindex.`);
console.log(`Featured records found in source: ${featuredFound.size}/${featuredIds.size}.`);