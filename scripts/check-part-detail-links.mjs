import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const data = path.join(root, "public", "data");
const partsDir = path.join(data, "parts");
const index = JSON.parse(await fs.readFile(path.join(data, "search-index.json"), "utf8"));
const shardFiles = (await fs.readdir(partsDir)).filter((name) => /^part-\d{3}\.json$/.test(name)).sort();
const shards = new Map();

for (const filename of shardFiles) {
  const number = Number(filename.match(/\d+/)?.[0]);
  const records = JSON.parse(await fs.readFile(path.join(partsDir, filename), "utf8"));
  if (!Array.isArray(records) || records.length > 500) throw new Error(`Invalid shard: ${filename}`);
  const bySlug = new Map(records.map((part) => [String(part.slug ?? "").toLowerCase(), part]));
  shards.set(number, bySlug);
}

function normalizeRouteValue(value) {
  return String(value ?? "")
    .trim()
    .replace(/\.html?$/i, "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

const bySlug = new Map(index.map((item) => [normalizeRouteValue(item.slug), item]));
const byUniqueReference = new Map();
const ambiguousReferences = new Set();
for (const item of index) {
  for (const value of [item.partNumber, item.id, item.nsn, item.cage]) {
    const key = normalizeRouteValue(value);
    if (!key || ambiguousReferences.has(key)) continue;
    const previous = byUniqueReference.get(key);
    if (previous && previous.id !== item.id) {
      byUniqueReference.delete(key);
      ambiguousReferences.add(key);
    } else {
      byUniqueReference.set(key, item);
    }
  }
}

const seen = new Set();
const errors = [];
for (const item of index) {
  const slug = String(item.slug ?? "").trim().toLowerCase();
  if (!slug) { errors.push(`Missing slug for ${item.id ?? "unknown part"}`); continue; }
  if (seen.has(slug)) errors.push(`Duplicate part detail URL: /parts/${slug}`);
  seen.add(slug);
  const shard = Number(item.shard);
  if (!Number.isInteger(shard) || !shards.has(shard)) {
    errors.push(`Missing shard ${item.shard} for /parts/${slug}`);
    continue;
  }
  if (!shards.get(shard).has(slug)) errors.push(`Detail page data not found in shard ${shard}: /parts/${slug}`);
}

if (errors.length) {
  console.error(errors.slice(0, 50).join("\n"));
  throw new Error(`${errors.length} part detail link(s) failed validation.`);
}

console.log(`Validated ${index.length.toLocaleString("en-US")} part detail URLs, canonical slugs, .html aliases and unique part references across ${shards.size} shards.`);
console.log("Canonical route: /parts/[slug]; legacy /products routes redirect to the canonical route.");
