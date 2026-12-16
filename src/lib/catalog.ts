import "server-only";
import { getBrands, getCategories, getFeaturedIds, getPartFromShard, getPlatforms, getSearchIndex } from "@/lib/data";
import type { Part, PartFilters, PartPageResult, SearchPart } from "@/types";

export const PAGE_SIZE = 24;

export function normalizeSearch(value: string) {
  return value
    .slice(0, 64)
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[-_./]+/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function exactMatch(part: SearchPart, query: string) {
  const normalized = normalizeSearch(query);
  return [part.partNumber, part.id, part.slug, part.nsn, part.cage]
    .filter(Boolean)
    .some((value) => normalizeSearch(value!) === normalized);
}

function matchScore(part: SearchPart, query: string) {
  const q = normalizeSearch(query);
  if (!q) return 0;
  const sku = normalizeSearch(part.partNumber);
  const id = normalizeSearch(part.id);
  const title = normalizeSearch(part.title);
  const brand = normalizeSearch(part.brandName);
  const cat = normalizeSearch(part.categoryName);
  const text = part.searchText;
  if ([sku, id, title].includes(q)) return 1000;
  if (sku.startsWith(q) || id.startsWith(q) || title.startsWith(q)) return 800;
  if (brand.startsWith(q) || cat.startsWith(q)) return 600;
  const tokens = q.split(" ").filter(Boolean);
  const matches = tokens.filter((token) => text.includes(token));
  if (matches.length === tokens.length) return 300 + matches.length * 10;
  if (matches.length) return 100 + matches.length * 5;
  return 0;
}

export async function searchParts(query: string, limit = 8): Promise<SearchPart[]> {
  const normalized = normalizeSearch(query);
  if (normalized.length < 2) return [];
  const index = await getSearchIndex();
  const exact: SearchPart[] = [];
  const prefix: SearchPart[] = [];
  const keyword: { item: SearchPart; score: number }[] = [];
  for (const item of index) {
    if (exactMatch(item, query)) exact.push(item);
    else {
      const score = matchScore(item, query);
      if (score >= 600) prefix.push(item);
      else if (score > 0) keyword.push({ item, score });
    }
  }
  keyword.sort((a, b) => b.score - a.score || a.item.partNumber.localeCompare(b.item.partNumber));
  return [...exact, ...prefix, ...keyword.map((entry) => entry.item)].slice(0, limit);
}

type PartLookup = { bySlug: Map<string, SearchPart>; byReference: Map<string, SearchPart> };
let partLookupCache: PartLookup | null = null;

function normalizePartRouteValue(value: string): string {
  let decoded = String(value ?? "").trim();
  try { decoded = decodeURIComponent(decoded); } catch { /* Keep the original value if a legacy URL is malformed. */ }
  return decoded
    .replace(/\.html?$/i, "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

async function getPartLookup(): Promise<PartLookup> {
  if (partLookupCache) return partLookupCache;
  const index = await getSearchIndex();
  const bySlug = new Map<string, SearchPart>();
  const byReference = new Map<string, SearchPart>();
  const ambiguousReferences = new Set<string>();
  for (const part of index) {
    const slugKey = normalizePartRouteValue(part.slug);
    if (slugKey) bySlug.set(slugKey, part);
    for (const reference of [part.partNumber, part.id, part.nsn, part.cage]) {
      const key = reference ? normalizePartRouteValue(reference) : "";
      if (!key || ambiguousReferences.has(key)) continue;
      const existing = byReference.get(key);
      if (existing && existing.id !== part.id) {
        byReference.delete(key);
        ambiguousReferences.add(key);
      } else {
        byReference.set(key, part);
      }
    }
  }
  partLookupCache = { bySlug, byReference };
  return partLookupCache;
}

export async function getPartBySlug(rawSlug: string): Promise<Part | null> {
  const lookupKey = normalizePartRouteValue(rawSlug);
  if (!lookupKey) return null;

  const { bySlug, byReference } = await getPartLookup();
  // Support canonical slugs plus older links that used part numbers, NSNs,
  // CAGE references, IDs, or source .html filenames.
  const match = bySlug.get(lookupKey) ?? byReference.get(lookupKey);
  if (!match) return null;

  try {
    const part = await getPartFromShard(match.shard, match.slug);
    if (part) return part;
  } catch {
    // A missing or damaged shard pointer should not immediately break a valid URL.
  }

  // Recovery path for an outdated shard pointer. Shard reads are cached, so
  // any subsequent lookup does not repeatedly hit the filesystem.
  const shardCount = Math.ceil((await getSearchIndex()).length / 500);
  for (let shard = 0; shard < shardCount; shard += 1) {
    try {
      const part = await getPartFromShard(shard, match.slug);
      if (part) return part;
    } catch {
      // Skip an unreadable shard and continue looking for the referenced part.
    }
  }
  return null;
}

export async function getPartById(id: string): Promise<Part | null> {
  const key = normalizePartRouteValue(id);
  if (!key) return null;
  const { byReference } = await getPartLookup();
  const match = byReference.get(key);
  if (!match) return null;
  try {
    return await getPartFromShard(match.shard, match.slug);
  } catch {
    return null;
  }
}

function platformMatches(part: SearchPart, platformName: string, platformSlug: string) {
  const name = normalizeSearch(platformName);
  const slug = normalizeSearch(platformSlug);
  return part.searchText.includes(name) || part.searchText.includes(slug);
}

export async function listParts(filters: PartFilters = {}): Promise<PartPageResult> {
  const index = await getSearchIndex();
  const [platforms] = await Promise.all([getPlatforms()]);
  const q = normalizeSearch(filters.q ?? "");
  const category = filters.category ?? "";
  const brand = filters.brand ?? "";
  const platform = filters.platform ?? "";
  const availability = filters.availability ?? "";
  const sort = filters.sort ?? (q ? "relevance" : "newest");

  let rows = index.filter((part) => {
    if (category && part.categorySlug !== category) return false;
    if (brand && part.brandSlug !== brand) return false;
    if (platform) {
      const entry = platforms.find((candidate) => candidate.slug === platform);
      if (!entry || !platformMatches(part, entry.name, entry.slug)) return false;
    }
    if (availability && availability !== "quote-based-sourcing") return false;
    return !q || matchScore(part, q) > 0;
  });

  if (sort === "title-asc") rows.sort((a, b) => a.title.localeCompare(b.title));
  else if (sort === "brand-asc") rows.sort((a, b) => a.brandName.localeCompare(b.brandName) || a.partNumber.localeCompare(b.partNumber));
  else if (sort === "relevance" && q) rows.sort((a, b) => matchScore(b, q) - matchScore(a, q));
  else rows.sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));

  const total = rows.length;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(Math.max(1, Number(filters.page) || 1), pageCount);
  const start = (page - 1) * PAGE_SIZE;
  return {
    parts: rows.slice(start, start + PAGE_SIZE),
    total,
    page,
    pageSize: PAGE_SIZE,
    pageCount,
    filters: { ...filters, sort, page },
  };
}

export async function getPartFilters() {
  const [categories, brands, platforms] = await Promise.all([getCategories(), getBrands(), getPlatforms()]);
  return { categories, brands, platforms };
}

export async function getFeaturedParts() {
  const ids = await getFeaturedIds();
  const index = await getSearchIndex();
  const output: SearchPart[] = [];
  for (const id of ids.slice(0, 8)) {
    const row = index.find((part) => part.id === id);
    if (row) output.push(row);
  }
  return output;
}

export async function getRelatedParts(part: Part, limit = 4) {
  const index = await getSearchIndex();
  return index
    .filter((row) => row.slug !== part.slug && (row.categorySlug === part.categorySlug || row.brandSlug === part.brandSlug))
    .slice(0, limit);
}

export async function getCategoryBySlug(slug: string) {
  const categories = await getCategories();
  return categories.find((category) => category.slug === slug) ?? null;
}

export async function getBrandBySlug(slug: string) {
  const brands = await getBrands();
  return brands.find((brand) => brand.slug === slug) ?? null;
}

export async function getPlatformBySlug(slug: string) {
  const platforms = await getPlatforms();
  return platforms.find((platform) => platform.slug === slug) ?? null;
}

export async function getPartsForCategory(slug: string, page = 1) {
  return listParts({ category: slug, page, sort: "newest" });
}

export async function getPartsForBrand(slug: string, page = 1) {
  return listParts({ brand: slug, page, sort: "newest" });
}

export async function getPartsForPlatform(slug: string, page = 1) {
  return listParts({ platform: slug, page, sort: "newest" });
}
