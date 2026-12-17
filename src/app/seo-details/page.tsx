import type { Metadata } from "next";
import Link from "next/link";
import {
  getBrands,
  getCategories,
  getFAQs,
  getGuides,
  getPlatforms,
  getSearchIndex,
  getSiteConfig,
} from "@/lib/data";
import { generateSitemaps, pageEntries, SITEMAP_CHUNK } from "@/lib/sitemap";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "SEO Details (Internal)",
  description: "Internal SEO, AEO, GEO, LLMO, and sitemap architecture dashboard for the TurboIron SEO team.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

const METADATA_ROUTE_TEMPLATES = [
  "/",
  "/parts",
  "/parts/[slug]",
  "/products",
  "/products/[slug]",
  "/categories",
  "/categories/[slug]",
  "/brands",
  "/brands/[slug]",
  "/platforms",
  "/platforms/[slug]",
  "/blog",
  "/blog/[slug]",
  "/about",
  "/faq",
  "/contact",
  "/directory",
  "/services",
  "/sitemap",
];

const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "PerplexityBot",
  "Google-Extended",
];

type PageMetaSpec = {
  route: string;
  title: string;
  description: string;
  canonical: string;
  robots: string;
  ogType: string;
  schemas: string;
};

const PAGE_META_CATALOG: PageMetaSpec[] = [
  {
    route: "/",
    title: "Gas Turbine & Industrial Spare Parts Sourcing | TurboIron",
    description: "Find gas turbine and industrial spare parts by OEM part number, manufacturer or equipment reference. Send your requirement to TurboIron for a quotation.",
    canonical: "/",
    robots: "index, follow (max-image-preview: large)",
    ogType: "website",
    schemas: "Organization, WebSite, WebPage (Speakable), HowTo",
  },
  {
    route: "/parts",
    title: "Gas Turbine & Industrial Spare Parts | TurboIron",
    description: "Search industrial spare parts by OEM part number, manufacturer, NSN, CAGE code or equipment platform and request a quotation.",
    canonical: "/parts",
    robots: "index, follow (noindex when filtered via query params)",
    ogType: "website",
    schemas: "CollectionPage, BreadcrumbList, FAQPage",
  },
  {
    route: "/parts/[slug]",
    title: "${part.partNumber} ${part.brandName} Spare Part | TurboIron",
    description: "${part.title}. Request a quotation for ${part.partNumber} by ${part.brandName} from TurboIron.",
    canonical: "/parts/${part.slug}",
    robots: "index, follow if part.seoIndexable === true; else noindex, follow",
    ogType: "website",
    schemas: "Product, BreadcrumbList, FAQPage",
  },
  {
    route: "/brands",
    title: "OEM Brands and Industrial Spare Parts Manufacturers | TurboIron",
    description: "Browse TurboIron manufacturer references by equipment group. Find related gas turbine and industrial component references and request a quotation.",
    canonical: "/brands",
    robots: "index, follow",
    ogType: "website",
    schemas: "CollectionPage, BreadcrumbList, FAQPage",
  },
  {
    route: "/brands/[slug]",
    title: "${brand.name} Industrial Spare Parts | TurboIron",
    description: "Explore ${brand.name} component references for gas turbine and industrial equipment. Request a quotation with the full part number and application details.",
    canonical: "/brands/${brand.slug}",
    robots: "index, follow if brand.count >= 3 & unfiltered; else noindex, follow",
    ogType: "website",
    schemas: "CollectionPage, BreadcrumbList, FAQPage",
  },
  {
    route: "/categories",
    title: "Industrial Spare Parts Categories | TurboIron",
    description: "Explore gas turbine and industrial component categories, from turbine assemblies and controls to valves, pumps and instrumentation.",
    canonical: "/categories",
    robots: "index, follow",
    ogType: "website",
    schemas: "CollectionPage, BreadcrumbList, FAQPage",
  },
  {
    route: "/categories/[slug]",
    title: "${category.name} Industrial Spare Parts | TurboIron",
    description: "${category.description} Browse related component references and request a quote for your equipment requirement.",
    canonical: "/categories/${category.slug}",
    robots: "index, follow (noindex when filtered)",
    ogType: "website",
    schemas: "CollectionPage, BreadcrumbList, FAQPage",
  },
  {
    route: "/platforms",
    title: "Gas Turbine Equipment Platforms | TurboIron",
    description: "Explore turbine equipment platforms and related industrial component references.",
    canonical: "/platforms",
    robots: "index, follow",
    ogType: "website",
    schemas: "CollectionPage, BreadcrumbList, FAQPage",
  },
  {
    route: "/platforms/[slug]",
    title: "${platform.name} Spare Parts | TurboIron",
    description: "${platform.description} Explore associated references and request a quotation with the exact equipment details.",
    canonical: "/platforms/${platform.slug}",
    robots: "index, follow if platform.partCount >= 3 & unfiltered; else noindex, follow",
    ogType: "website",
    schemas: "CollectionPage, BreadcrumbList, FAQPage",
  },
  {
    route: "/blog",
    title: "Industrial Procurement & Turbine Spare Parts Guides | TurboIron",
    description: "Practical reference guides for gas turbine components, part identification, industrial spare-parts RFQs and maintenance procurement.",
    canonical: "/blog",
    robots: "index, follow",
    ogType: "website",
    schemas: "CollectionPage, BreadcrumbList, FAQPage",
  },
  {
    route: "/blog/[slug]",
    title: "${guide.title} | TurboIron",
    description: "${guide.excerpt}",
    canonical: "/blog/${slug}",
    robots: "index, follow",
    ogType: "article",
    schemas: "Article, BreadcrumbList",
  },
  {
    route: "/about",
    title: "About TurboIron | Industrial Parts Sourcing | TurboIron",
    description: "Learn about TurboIron’s quote-led sourcing support for gas turbine and industrial spare parts, OEM references and multi-manufacturer requirements.",
    canonical: "/about",
    robots: "index, follow",
    ogType: "website",
    schemas: "AboutPage, BreadcrumbList, FAQPage",
  },
  {
    route: "/services",
    title: "Industrial Spare Parts Sourcing Support | TurboIron",
    description: "Explore TurboIron sourcing support for industrial spare parts, technical references, documentation requests and delivery coordination.",
    canonical: "/services",
    robots: "index, follow",
    ogType: "website",
    schemas: "WebPage, BreadcrumbList, FAQPage",
  },
  {
    route: "/faq",
    title: "Industrial Spare Parts FAQs | TurboIron",
    description: "Answers for industrial buyers about part identification, OEM references, quotations, documentation, compatibility and delivery coordination.",
    canonical: "/faq",
    robots: "index, follow",
    ogType: "website",
    schemas: "FAQPage, BreadcrumbList",
  },
  {
    route: "/contact",
    title: "Contact TurboIron | TurboIron",
    description: "Contact TurboIron sales about gas turbine and industrial spare parts, part references and sourcing requirements.",
    canonical: "/contact",
    robots: "index, follow",
    ogType: "website",
    schemas: "ContactPage, BreadcrumbList",
  },
  {
    route: "/directory",
    title: "Industrial Parts Directory | TurboIron",
    description: "Explore industrial spare parts by component category, manufacturer and gas turbine equipment platform.",
    canonical: "/directory",
    robots: "index, follow",
    ogType: "website",
    schemas: "CollectionPage, BreadcrumbList, FAQPage",
  },
  {
    route: "/sitemap",
    title: "HTML Sitemap | TurboIron",
    description: "Complete HTML sitemap of TurboIron pages, component categories, OEM manufacturers, turbine platforms, and technical procurement guides.",
    canonical: "/sitemap",
    robots: "index, follow",
    ogType: "website",
    schemas: "WebPage, BreadcrumbList",
  },
  {
    route: "/products & /products/[slug]",
    title: "Legacy Alias Redirects",
    description: "Redirects legacy /products URLs to canonical /parts and /parts/[slug].",
    canonical: "/parts / /parts/[slug]",
    robots: "Redirect (307/308 to /parts)",
    ogType: "—",
    schemas: "—",
  },
  {
    route: "/seo-details",
    title: "SEO Details (Internal) | TurboIron",
    description: "Internal SEO, AEO, GEO, LLMO, and sitemap architecture dashboard for the TurboIron SEO team.",
    canonical: "None",
    robots: "noindex, nofollow, nocache (Basic Auth)",
    ogType: "—",
    schemas: "—",
  },
];

export default async function SeoDetailsPage() {
  const [index, brands, categories, platforms, guides, faqPageItems, homeFaqs, site, sitemapChunks, chunkZeroEntries] =
    await Promise.all([
      getSearchIndex(),
      getBrands(),
      getCategories(),
      getPlatforms(),
      getGuides(),
      getFAQs("faqPage"),
      getFAQs("home"),
      getSiteConfig(),
      generateSitemaps(),
      pageEntries(),
    ]);

  const indexableParts = index.filter((item) => item.seoIndexable);
  const noindexParts = index.length - indexableParts.length;
  const indexablePct = index.length > 0 ? ((indexableParts.length / index.length) * 100).toFixed(1) : "0.0";

  const indexableBrands = brands.filter((item) => item.count >= 3);
  const noindexBrands = brands.length - indexableBrands.length;

  const indexablePlatforms = platforms.filter((item) => item.partCount >= 3);
  const noindexPlatforms = platforms.length - indexablePlatforms.length;

  const guidesWithDates = guides.filter((g) => g.publishedAt && !Number.isNaN(Date.parse(g.publishedAt)));
  const totalCanonicalUrls = chunkZeroEntries.length + indexableParts.length;

  const chunkRows = sitemapChunks.map(({ id }) => {
    if (id === 0) {
      return {
        id,
        url: `/sitemaps/0.xml`,
        scope: "Static pages, brands, categories, platforms & guides",
        count: chunkZeroEntries.length,
      };
    }
    const start = (id - 1) * SITEMAP_CHUNK;
    const count = Math.max(0, Math.min(SITEMAP_CHUNK, indexableParts.length - start));
    return {
      id,
      url: `/sitemaps/${id}.xml`,
      scope: `Indexable parts (${(start + 1).toLocaleString("en-US")}–${(start + count).toLocaleString("en-US")})`,
      count,
    };
  });

  return (
    <div style={{ background: "#0b131e", color: "#e6edf5", minHeight: "100vh", paddingBlock: "3rem 4.5rem" }}>
      <div className="container" style={{ maxWidth: "1200px" }}>
        {/* Header */}
        <header
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "flex-end",
            gap: "1.25rem",
            paddingBottom: "1.75rem",
            marginBottom: "2rem",
            borderBottom: "1px solid rgba(169, 196, 227, 0.16)",
          }}
        >
          <div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.75rem" }}>
              <span
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  padding: "0.25rem 0.65rem",
                  borderRadius: "999px",
                  background: "rgba(115, 153, 197, 0.18)",
                  border: "1px solid rgba(115, 153, 197, 0.4)",
                  color: "#a9c4e3",
                }}
              >
                Internal SEO Console
              </span>
              <span
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  padding: "0.25rem 0.65rem",
                  borderRadius: "999px",
                  background: "rgba(239, 68, 68, 0.14)",
                  border: "1px solid rgba(239, 68, 68, 0.35)",
                  color: "#fca5a5",
                }}
              >
                noindex · Basic Auth
              </span>
            </div>
            <h1 style={{ margin: 0, fontSize: "clamp(1.75rem, 3vw, 2.35rem)", color: "#ffffff" }}>
              TurboIron SEO, AEO, GEO &amp; Sitemap Architecture
            </h1>
            <p style={{ margin: "0.5rem 0 0", color: "#9cb8d8", maxWidth: "70ch", lineHeight: 1.55 }}>
              Live diagnostic view for <strong style={{ color: "#ffffff" }}>{site.domain}</strong> — indexation gates,
              sitemap chunking, metadata rules, JSON-LD schemas, and AI crawler policies.
            </p>
          </div>
          <div
            style={{
              padding: "0.85rem 1.15rem",
              borderRadius: "0.75rem",
              background: "rgba(20, 34, 49, 0.9)",
              border: "1px solid rgba(169, 196, 227, 0.2)",
              textAlign: "right",
            }}
          >
            <div style={{ fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.08em", color: "#9cb8d8" }}>
              Canonical Sitemap URLs
            </div>
            <div style={{ fontSize: "1.6rem", fontWeight: 800, color: "#ffffff", lineHeight: 1.2 }}>
              {totalCanonicalUrls.toLocaleString("en-US")}
            </div>
          </div>
        </header>

        {/* KPI Grid */}
        <section
          aria-label="Indexation summary"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(185px, 1fr))",
            gap: "1rem",
            marginBottom: "2.25rem",
          }}
        >
          {[
            {
              label: "Indexable Parts",
              value: indexableParts.length.toLocaleString("en-US"),
              sub: `${indexablePct}% of ${index.length.toLocaleString("en-US")} total`,
              accent: "#4ade80",
            },
            {
              label: "Noindex Parts",
              value: noindexParts.toLocaleString("en-US"),
              sub: "Searchable, excluded from sitemap",
              accent: "#fbbf24",
            },
            {
              label: "Indexable Brands",
              value: `${indexableBrands.length} / ${brands.length}`,
              sub: `${noindexBrands} noindex (< 3 parts)`,
              accent: "#60a5fa",
            },
            {
              label: "Indexable Platforms",
              value: `${indexablePlatforms.length} / ${platforms.length}`,
              sub: `${noindexPlatforms} noindex (< 3 parts)`,
              accent: "#60a5fa",
            },
            {
              label: "Categories",
              value: String(categories.length),
              sub: "100% indexable",
              accent: "#4ade80",
            },
            {
              label: "Sitemap Chunks",
              value: String(sitemapChunks.length),
              sub: `${SITEMAP_CHUNK.toLocaleString("en-US")} URLs / chunk`,
              accent: "#a78bfa",
            },
          ].map((kpi) => (
            <div
              key={kpi.label}
              style={{
                padding: "1.1rem 1.2rem",
                borderRadius: "0.85rem",
                background: "linear-gradient(145deg, rgba(28, 46, 66, 0.85), rgba(16, 27, 40, 0.95))",
                border: "1px solid rgba(169, 196, 227, 0.18)",
                borderTop: `3px solid ${kpi.accent}`,
              }}
            >
              <div style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.06em", color: "#9cb8d8" }}>
                {kpi.label}
              </div>
              <div style={{ fontSize: "1.65rem", fontWeight: 800, color: "#ffffff", marginBlock: "0.25rem" }}>
                {kpi.value}
              </div>
              <div style={{ fontSize: "0.8rem", color: "#b9d1ea" }}>{kpi.sub}</div>
            </div>
          ))}
        </section>

        {/* Two-column main content */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "1.5rem", marginBottom: "1.5rem" }}>
          {/* Sitemap Chunking Table */}
          <section
            style={{
              padding: "1.5rem",
              borderRadius: "0.9rem",
              background: "rgba(20, 34, 49, 0.78)",
              border: "1px solid rgba(169, 196, 227, 0.18)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <h2 style={{ margin: 0, fontSize: "1.2rem", color: "#ffffff" }}>1. Sitemap Chunking</h2>
              <Link href="/sitemap-index.xml" style={{ color: "#7dd3fc", fontSize: "0.85rem", fontWeight: 600 }}>
                /sitemap-index.xml &rarr;
              </Link>
            </div>
            <p style={{ fontSize: "0.88rem", color: "#9cb8d8", marginTop: 0 }}>
              Configured via <code>SITEMAP_CHUNK={SITEMAP_CHUNK}</code> in <code>src/lib/sitemap.ts</code>. Chunk 0
              serves non-product routes; chunks 1–{sitemapChunks.length - 1} serve indexable part URLs.
            </p>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.86rem" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid rgba(169, 196, 227, 0.2)", textAlign: "left", color: "#9cb8d8" }}>
                    <th style={{ padding: "0.55rem 0.5rem" }}>Chunk</th>
                    <th style={{ padding: "0.55rem 0.5rem" }}>Endpoint</th>
                    <th style={{ padding: "0.55rem 0.5rem" }}>Scope</th>
                    <th style={{ padding: "0.55rem 0.5rem", textAlign: "right" }}>URLs</th>
                  </tr>
                </thead>
                <tbody>
                  {chunkRows.map((row) => (
                    <tr key={row.id} style={{ borderBottom: "1px solid rgba(169, 196, 227, 0.1)" }}>
                      <td style={{ padding: "0.55rem 0.5rem", fontWeight: 700, color: "#ffffff" }}>#{row.id}</td>
                      <td style={{ padding: "0.55rem 0.5rem" }}>
                        <Link href={row.url} style={{ color: "#7dd3fc" }}>
                          {row.url}
                        </Link>
                      </td>
                      <td style={{ padding: "0.55rem 0.5rem", color: "#cbd5e1" }}>{row.scope}</td>
                      <td style={{ padding: "0.55rem 0.5rem", textAlign: "right", fontWeight: 600, color: "#ffffff" }}>
                        {row.count.toLocaleString("en-US")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Metadata & Canonical Rules */}
          <section
            style={{
              padding: "1.5rem",
              borderRadius: "0.9rem",
              background: "rgba(20, 34, 49, 0.78)",
              border: "1px solid rgba(169, 196, 227, 0.18)",
            }}
          >
            <h2 style={{ margin: "0 0 1rem", fontSize: "1.2rem", color: "#ffffff" }}>2. Metadata &amp; Indexation Rules</h2>
            <ul style={{ margin: 0, paddingLeft: "1.15rem", lineHeight: 1.75, fontSize: "0.9rem", color: "#cbd5e1" }}>
              <li>
                <strong>Title Normalization:</strong> Clipped cleanly at <code>48</code> chars in{" "}
                <code>createPageMetadata()</code> + <code>| TurboIron</code> layout template.
              </li>
              <li>
                <strong>Meta Description:</strong> Clipped at word boundaries to <code>160</code> chars.
              </li>
              <li>
                <strong>Canonical URLs:</strong> Strips query strings, hashes, and trailing slashes via{" "}
                <code>alternates.canonical</code> + <code>metadataBase</code>.
              </li>
              <li>
                <strong>Indexable Robots:</strong> <code>index, follow</code>, <code>max-image-preview: large</code>,{" "}
                <code>max-snippet: -1</code>, <code>max-video-preview: -1</code>.
              </li>
              <li>
                <strong>Thin / Gated Robots:</strong> <code>noindex, follow</code> on parts failing{" "}
                <code>seoIndexable</code>, brands with <code>&lt; 3</code> parts, and platforms with{" "}
                <code>&lt; 3</code> parts.
              </li>
              <li>
                <strong>Social Cards:</strong> OpenGraph (<code>1200x630</code> <code>/images/og-default.png</code>) &amp;
                Twitter <code>summary_large_image</code>.
              </li>
            </ul>
          </section>
        </div>

        {/* Second Row: Crawlers/LLMO + JSON-LD + Gaps */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1.5rem", marginBottom: "1.5rem" }}>
          <section
            style={{
              padding: "1.5rem",
              borderRadius: "0.9rem",
              background: "rgba(20, 34, 49, 0.78)",
              border: "1px solid rgba(169, 196, 227, 0.18)",
            }}
          >
            <h2 style={{ margin: "0 0 0.85rem", fontSize: "1.15rem", color: "#ffffff" }}>3. Crawlers, AI &amp; LLMO</h2>
            <p style={{ fontSize: "0.86rem", color: "#9cb8d8", marginTop: 0 }}>
              Endpoints:{" "}
              <Link href="/robots.txt" style={{ color: "#7dd3fc" }}>/robots.txt</Link> ·{" "}
              <Link href="/llms.txt" style={{ color: "#7dd3fc" }}>/llms.txt</Link>
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", marginBottom: "1rem" }}>
              {AI_CRAWLERS.map((bot) => (
                <span
                  key={bot}
                  style={{
                    fontSize: "0.78rem",
                    padding: "0.25rem 0.6rem",
                    borderRadius: "0.45rem",
                    background: "rgba(74, 222, 128, 0.12)",
                    border: "1px solid rgba(74, 222, 128, 0.3)",
                    color: "#86efac",
                  }}
                >
                  {bot}
                </span>
              ))}
            </div>
            <ul style={{ margin: 0, paddingLeft: "1.15rem", lineHeight: 1.7, fontSize: "0.88rem", color: "#cbd5e1" }}>
              <li>
                <strong>Disallowed:</strong> <code>/api/</code>, <code>/data/</code>, and <code>/seo-details</code>{" "}
                (Basic Auth + <code>X-Robots-Tag: noindex, nofollow</code>)
              </li>
              <li>
                <strong>llms.txt Coverage:</strong> Verified contact details, curated brand/platform links, and{" "}
                <strong>{faqPageItems.length}</strong> FAQ answers (+ <strong>{homeFaqs.length}</strong> home FAQs).
              </li>
            </ul>
          </section>

          <section
            style={{
              padding: "1.5rem",
              borderRadius: "0.9rem",
              background: "rgba(20, 34, 49, 0.78)",
              border: "1px solid rgba(169, 196, 227, 0.18)",
            }}
          >
            <h2 style={{ margin: "0 0 0.85rem", fontSize: "1.15rem", color: "#ffffff" }}>4. Structured Data (JSON-LD)</h2>
            <ul style={{ margin: 0, paddingLeft: "1.15rem", lineHeight: 1.75, fontSize: "0.88rem", color: "#cbd5e1" }}>
              <li>
                <strong>Global Layout:</strong> <code>Organization</code> &amp; <code>WebSite</code> (<code>SearchAction</code>)
              </li>
              <li>
                <strong>Home Page:</strong> <code>WebPage</code> (<code>SpeakableSpecification</code>) &amp;{" "}
                <code>HowTo</code>
              </li>
              <li>
                <strong>Parts &amp; Products:</strong> <code>Product</code> &amp; <code>BreadcrumbList</code>
              </li>
              <li>
                <strong>Guides / Blog:</strong> <code>Article</code> &amp; <code>BreadcrumbList</code>
              </li>
              <li>
                <strong>FAQ &amp; Entity Pages:</strong> <code>FAQPage</code> &amp; <code>BreadcrumbList</code>
              </li>
              <li>
                <strong>XSS Sanitization:</strong> <code>JsonLd</code> escapes <code>&lt;</code> to <code>\u003c</code>.
              </li>
            </ul>
          </section>

          <section
            style={{
              padding: "1.5rem",
              borderRadius: "0.9rem",
              background: "rgba(20, 34, 49, 0.78)",
              border: "1px solid rgba(169, 196, 227, 0.18)",
            }}
          >
            <h2 style={{ margin: "0 0 0.85rem", fontSize: "1.15rem", color: "#ffffff" }}>5. Content &amp; GEO Gaps</h2>
            <ul style={{ margin: 0, paddingLeft: "1.15rem", lineHeight: 1.75, fontSize: "0.88rem", color: "#cbd5e1" }}>
              <li>
                <strong>Guide Publication Dates:</strong>{" "}
                <strong style={{ color: guidesWithDates.length === guides.length ? "#86efac" : "#fcd34d" }}>
                  {guidesWithDates.length} / {guides.length}
                </strong>{" "}
                guides have verified <code>publishedAt</code> dates.
              </li>
              <li>
                <strong>Thin Part Descriptions:</strong>{" "}
                <strong style={{ color: "#fcd34d" }}>{noindexParts.toLocaleString("en-US")}</strong> parts remain{" "}
                <code>noindex</code> until enriched with verified technical specs.
              </li>
              <li>
                <strong>Synthetic Timestamps:</strong> Disabled — <code>lastmod</code> is omitted on parts to avoid
                unverified import dates.
              </li>
            </ul>
          </section>
        </div>

        {/* Per-Page Meta Tags, Titles & Descriptions */}
        <section
          style={{
            padding: "1.5rem",
            borderRadius: "0.9rem",
            background: "rgba(20, 34, 49, 0.78)",
            border: "1px solid rgba(169, 196, 227, 0.18)",
            marginBottom: "1.5rem",
          }}
        >
          <h2 style={{ margin: "0 0 0.45rem", fontSize: "1.2rem", color: "#ffffff" }}>
            6. Per-Page Meta Tags, Titles, Descriptions &amp; Schemas ({PAGE_META_CATALOG.length} Routes)
          </h2>
          <p style={{ margin: "0 0 1rem", fontSize: "0.86rem", color: "#9cb8d8" }}>
            Every route below inherits <code>metadataBase</code> (<code>{site.domain}</code>), OpenGraph{" "}
            <code>1200x630</code> image (<code>/images/og-default.png</code>), and Twitter{" "}
            <code>summary_large_image</code> from <code>createPageMetadata()</code>.
          </p>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.83rem" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(169, 196, 227, 0.22)", textAlign: "left", color: "#9cb8d8" }}>
                  <th style={{ padding: "0.6rem 0.55rem", whiteSpace: "nowrap" }}>Route</th>
                  <th style={{ padding: "0.6rem 0.55rem", minWidth: "210px" }}>Title</th>
                  <th style={{ padding: "0.6rem 0.55rem", minWidth: "260px" }}>Meta Description</th>
                  <th style={{ padding: "0.6rem 0.55rem", minWidth: "160px" }}>Canonical &amp; Robots</th>
                  <th style={{ padding: "0.6rem 0.55rem", minWidth: "160px" }}>OG &amp; JSON-LD</th>
                </tr>
              </thead>
              <tbody>
                {PAGE_META_CATALOG.map((item) => (
                  <tr key={item.route} style={{ borderBottom: "1px solid rgba(169, 196, 227, 0.1)", verticalAlign: "top" }}>
                    <td style={{ padding: "0.65rem 0.55rem", whiteSpace: "nowrap" }}>
                      <code style={{ color: "#7dd3fc", fontWeight: 700 }}>{item.route}</code>
                    </td>
                    <td style={{ padding: "0.65rem 0.55rem", color: "#ffffff", fontWeight: 600 }}>{item.title}</td>
                    <td style={{ padding: "0.65rem 0.55rem", color: "#cbd5e1", lineHeight: 1.5 }}>{item.description}</td>
                    <td style={{ padding: "0.65rem 0.55rem", color: "#b9d1ea", lineHeight: 1.5 }}>
                      <div><code>{item.canonical}</code></div>
                      <div style={{ fontSize: "0.78rem", color: item.robots.includes("noindex") ? "#fcd34d" : "#86efac", marginTop: "0.2rem" }}>
                        {item.robots}
                      </div>
                    </td>
                    <td style={{ padding: "0.65rem 0.55rem", color: "#cbd5e1", lineHeight: 1.5 }}>
                      <div><strong>OG:</strong> <code>{item.ogType}</code></div>
                      <div style={{ fontSize: "0.78rem", color: "#9cb8d8", marginTop: "0.2rem" }}>{item.schemas}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Route Templates */}
        <section
          style={{
            padding: "1.5rem",
            borderRadius: "0.9rem",
            background: "rgba(20, 34, 49, 0.78)",
            border: "1px solid rgba(169, 196, 227, 0.18)",
          }}
        >
          <h2 style={{ margin: "0 0 0.85rem", fontSize: "1.15rem", color: "#ffffff" }}>
            7. Metadata-Enabled Route Templates ({METADATA_ROUTE_TEMPLATES.length})
          </h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            {METADATA_ROUTE_TEMPLATES.map((route) => (
              <code
                key={route}
                style={{
                  fontSize: "0.8rem",
                  padding: "0.3rem 0.65rem",
                  borderRadius: "0.45rem",
                  background: "rgba(15, 23, 42, 0.85)",
                  border: "1px solid rgba(169, 196, 227, 0.2)",
                  color: "#e2e8f0",
                }}
              >
                {route}
              </code>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
