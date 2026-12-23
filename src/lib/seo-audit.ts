import { cleanText } from "@/lib/seo";

export type AuditGroup =
  | "Static pages"
  | "Templates"
  | "Brands"
  | "Categories"
  | "Platforms"
  | "Guides"
  | "Technical";

export const AUDIT_GROUPS: AuditGroup[] = [
  "Static pages",
  "Templates",
  "Brands",
  "Categories",
  "Platforms",
  "Guides",
  "Technical",
];

export type AuditLink = { href: string; label: string; note?: string };
export type AuditSection = { name: string; detail: string };
export type AuditFact = { label: string; value: string };

export type PageAudit = {
  id: string;
  group: AuditGroup;
  pageType: string;
  route: string;
  name: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  canonical: string;
  robots: string;
  indexable: boolean;
  inSitemap: boolean;
  ogType: string;
  schema: string;
  keywords: string[];
  description: string;
  sections: AuditSection[];
  internalLinks: AuditLink[];
  externalLinks: AuditLink[];
  technical: AuditFact[];
  notes?: string;
};

export type SitemapChunkAudit = {
  id: number;
  url: string;
  scope: string;
  count: number;
};

export type AuditOverview = {
  totalBrands: number;
  indexableBrands: number;
  totalCategories: number;
  totalPlatforms: number;
  indexablePlatforms: number;
  noindexPlatforms: number;
  totalGuides: number;
  guidesWithDates: number;
  templateCount: number;
  sitemapChunks: SitemapChunkAudit[];
  sitemapUrlCount: number;
  sitemapChunkSize: number;
  schemas: string[];
  aiCrawlers: string[];
  authConfigured: boolean;
  faqCounts: {
    page: number;
    home: number;
    groups: { key: string; label: string; count: number }[];
  };
};

export type AuditDataset = {
  generatedAt: string;
  siteName: string;
  domain: string;
  contact: {
    salesEmail: string;
    generalEmail: string;
    phone: string;
    whatsappUrl: string;
    address: string;
  };
  overview: AuditOverview;
  pages: PageAudit[];
};

export function uniqueKeywords(values: Array<string | undefined | null>): string[] {
  const seen = new Set<string>();
  const output: string[] = [];
  for (const value of values) {
    const cleaned = (value ?? "").replace(/\s+/g, " ").trim();
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    output.push(cleaned);
  }
  return output;
}

export function safeMetaTitle(title: string): string {
  return cleanText(title.replace(/\s*\|\s*TurboIron$/i, ""), 48);
}

export function safeMetaDescription(description: string): string {
  return cleanText(description, 160);
}

export function titleWithBrand(title: string): string {
  return `${safeMetaTitle(title)} | TurboIron`;
}

const CSV_HEADER = [
  "Group",
  "Page type",
  "Route",
  "Page name",
  "Title tag",
  "Meta description",
  "H1",
  "Canonical",
  "Robots",
  "Indexable",
  "In sitemap",
  "OG type",
  "JSON-LD schema",
  "Keywords",
  "Description",
  "Sections",
  "Internal links",
  "External links",
  "Technical details",
  "Notes",
];

function csvCell(value: string): string {
  const normalized = value.replace(/\r?\n/g, " ").trim();
  return /[",]/.test(normalized) ? `"${normalized.replace(/"/g, '""')}"` : normalized;
}

export function auditToCsv(records: PageAudit[]): string {
  const lines = records.map((record) =>
    [
      record.group,
      record.pageType,
      record.route,
      record.name,
      record.metaTitle,
      record.metaDescription,
      record.h1,
      record.canonical,
      record.robots,
      record.indexable ? "Yes" : "No",
      record.inSitemap ? "Yes" : "No",
      record.ogType,
      record.schema,
      record.keywords.join("; "),
      record.description,
      record.sections.map((section) => `${section.name}: ${section.detail}`).join(" | "),
      record.internalLinks.map((link) => `${link.href} (${link.label})`).join(" | "),
      record.externalLinks.map((link) => `${link.href} (${link.label})`).join(" | "),
      record.technical.map((fact) => `${fact.label}: ${fact.value}`).join(" | "),
      record.notes ?? "",
    ]
      .map(csvCell)
      .join(","),
  );

  return `\uFEFF${[CSV_HEADER.join(","), ...lines].join("\r\n")}\r\n`;
}
