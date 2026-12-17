import type { Metadata } from "next";
import Link from "next/link";
import { readFile } from "node:fs/promises";
import path from "node:path";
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
import type { SearchPart } from "@/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "SEO Details (Internal)",
  description: "Internal SEO, AEO, sitemap and indexing overview for the TurboIron team.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    nosnippet: true,
  },
};

const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "PerplexityBot",
  "Google-Extended",
  "CCBot",
  "anthropic-ai",
  "Applebot-Extended",
];

const META_CATALOG = [
  { route: "/", title: "Gas Turbine & Industrial Spare Parts Sourcing", description: "Find gas turbine and industrial spare parts by OEM part number, manufacturer or equipment reference. Send your requirement to TurboIron for a quotation.", canonical: "/", robots: "index, follow", og: "website", schema: "WebPage, HowTo; global Organization, WebSite" },
  { route: "/parts", title: "Gas Turbine & Industrial Spare Parts", description: "Search industrial spare parts by OEM part number, manufacturer, NSN, CAGE code or equipment platform and request a quotation.", canonical: "/parts (query params excluded)", robots: "index, follow; noindex when any query parameter is present", og: "website", schema: "WebPage, CollectionPage; global Organization, WebSite" },
  { route: "/parts/[slug]", title: "{partNumber} {brandName} Spare Part (trimmed to 48 chars)", description: "{part.title}. Request a quotation for {partNumber} by {brandName} from TurboIron.", canonical: "/parts/{part.slug}", robots: "index, follow when seoIndexable; otherwise noindex, follow", og: "website", schema: "Product; global Organization, WebSite" },
  { route: "/brands", title: "OEM Brands and Industrial Spare Parts Manufacturers", description: "Browse TurboIron manufacturer references by equipment group. Find related gas turbine and industrial component references and request a quotation.", canonical: "/brands", robots: "index, follow", og: "website", schema: "CollectionPage; global Organization, WebSite" },
  { route: "/brands/[slug]", title: "{brand.name} Industrial Spare Parts (trimmed to 48 chars)", description: "Explore {brand.name} component references for gas turbine and industrial equipment. Request a quotation with the full part number and application details.", canonical: "/brands/{brand.slug}", robots: "noindex when filtered or brand.count < 3; otherwise index, follow", og: "website", schema: "CollectionPage; global Organization, WebSite" },
  { route: "/categories", title: "Industrial Spare Parts Categories", description: "Explore gas turbine and industrial component categories, from turbine assemblies and controls to valves, pumps and instrumentation.", canonical: "/categories", robots: "index, follow", og: "website", schema: "CollectionPage; global Organization, WebSite" },
  { route: "/categories/[slug]", title: "{category.name} Industrial Spare Parts (trimmed to 48 chars)", description: "{category.description} Browse related component references and request a quote for your equipment requirement.", canonical: "/categories/{category.slug}", robots: "noindex when filtered; otherwise index, follow", og: "website", schema: "CollectionPage; global Organization, WebSite" },
  { route: "/platforms", title: "Gas Turbine Equipment Platforms", description: "Explore turbine equipment platforms and related industrial component references.", canonical: "/platforms", robots: "index, follow", og: "website", schema: "CollectionPage; global Organization, WebSite" },
  { route: "/platforms/[slug]", title: "{platform.name} Spare Parts (trimmed to 48 chars)", description: "{platform.description} Explore associated references and request a quotation with the exact equipment details.", canonical: "/platforms/{platform.slug}", robots: "noindex when filtered or platform.partCount < 3; otherwise index, follow", og: "website", schema: "CollectionPage; global Organization, WebSite" },
  { route: "/blog", title: "Industrial Procurement & Turbine Spare Parts Guides", description: "Practical reference guides for gas turbine components, part identification, industrial spare-parts RFQs and maintenance procurement.", canonical: "/blog", robots: "index, follow", og: "website", schema: "CollectionPage; global Organization, WebSite" },
  { route: "/blog/[slug]", title: "{guide.title} (trimmed to 48 chars)", description: "{guide.excerpt} (trimmed to 160 chars)", canonical: "/blog/{slug}", robots: "index, follow", og: "article", schema: "BlogPosting; optional HowTo; global Organization, WebSite" },
  { route: "/about", title: "About TurboIron | Industrial Parts Sourcing", description: "Learn about TurboIron’s quote-led sourcing support for gas turbine and industrial spare parts, OEM references and multi-manufacturer requirements.", canonical: "/about", robots: "index, follow", og: "website", schema: "AboutPage; global Organization, WebSite" },
  { route: "/services", title: "Industrial Spare Parts Sourcing Support", description: "Explore TurboIron sourcing support for industrial spare parts, technical references, documentation requests and delivery coordination.", canonical: "/services", robots: "index, follow", og: "website", schema: "WebPage; global Organization, WebSite" },
  { route: "/faq", title: "Industrial Spare Parts FAQs", description: "Answers for industrial buyers about part identification, OEM references, quotations, documentation, compatibility and delivery coordination.", canonical: "/faq", robots: "index, follow", og: "website", schema: "WebPage; global Organization, WebSite" },
  { route: "/contact", title: "Contact TurboIron", description: "Contact TurboIron sales about gas turbine and industrial spare parts, part references and sourcing requirements.", canonical: "/contact", robots: "index, follow", og: "website", schema: "ContactPage; global Organization, WebSite" },
  { route: "/directory", title: "Industrial Parts Directory", description: "Explore industrial spare parts by component category, manufacturer and gas turbine equipment platform.", canonical: "/directory", robots: "index, follow", og: "website", schema: "CollectionPage; global Organization, WebSite" },
  { route: "/sitemap", title: "HTML Sitemap", description: "Complete HTML sitemap of TurboIron pages, component categories, OEM manufacturers, turbine platforms, and technical procurement guides.", canonical: "/sitemap", robots: "index, follow", og: "website", schema: "BreadcrumbList; global Organization, WebSite" },
  { route: "/products", title: "No page metadata (legacy redirect)", description: "Not applicable; redirects to /parts.", canonical: "/parts", robots: "Redirect; no destination indexing controls here", og: "—", schema: "—" },
  { route: "/products/[slug]", title: "No page metadata (legacy redirect)", description: "Not applicable; redirects to /parts/{slug}.", canonical: "/parts/{slug}", robots: "Redirect; no destination indexing controls here", og: "—", schema: "—" },
] as const;

type DescriptionStats = {
  underForty: number;
  fortyToSeventyNine: number;
  eightyPlus: number;
};

async function getDescriptionStats(index: SearchPart[]): Promise<DescriptionStats> {
  const shardIds = [...new Set(index.map((part) => part.shard))];
  const stats: DescriptionStats = { underForty: 0, fortyToSeventyNine: 0, eightyPlus: 0 };
  const dataDirectory = path.join(process.cwd(), "public", "data", "parts");

  for (let offset = 0; offset < shardIds.length; offset += 8) {
    const shards = await Promise.all(
      shardIds.slice(offset, offset + 8).map(async (shardId) => {
        const filename = `part-${String(shardId).padStart(3, "0")}.json`;
        return JSON.parse(await readFile(path.join(dataDirectory, filename), "utf8")) as { description?: string }[];
      }),
    );

    for (const shard of shards) {
      for (const part of shard) {
        const length = (part.description ?? "").trim().length;
        if (length < 40) stats.underForty += 1;
        else if (length < 80) stats.fortyToSeventyNine += 1;
        else stats.eightyPlus += 1;
      }
    }
  }
  return stats;
}

function Table({ children, minWidth = "720px" }: { children: React.ReactNode; minWidth?: string }) {
  return (
    <div className="seo-table-wrap">
      <table style={{ minWidth }}>
        {children}
      </table>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="seo-panel">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export default async function SeoDetailsPage() {
  const [index, brands, categories, platforms, guides, faqItems, homeFaqs, site, sitemapChunks, chunkZeroEntries] =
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
  const descriptionStats = await getDescriptionStats(index);

  const indexableParts = index.filter((item) => item.seoIndexable);
  const noindexParts = index.length - indexableParts.length;
  const indexableBrands = brands.filter((item) => item.count >= 3);
  const indexablePlatforms = platforms.filter((item) => item.partCount >= 3);
  const guidesWithDates = guides.filter((guide) => guide.publishedAt && !Number.isNaN(Date.parse(guide.publishedAt))).length;
  const totalCanonicalUrls = chunkZeroEntries.length + indexableParts.length;
  const authConfigured = Boolean(process.env.SEO_USER && process.env.SEO_PASSWORD);
  const chunkRows = sitemapChunks.map(({ id }) => {
    if (id === 0) {
      return { id, url: "/sitemaps/0.xml", scope: "Static pages, brands, categories, platforms and guides", count: chunkZeroEntries.length };
    }
    const start = (id - 1) * SITEMAP_CHUNK;
    const count = Math.max(0, Math.min(SITEMAP_CHUNK, indexableParts.length - start));
    return {
      id,
      url: `/sitemaps/${id}.xml`,
      scope: `Indexable parts ${(start + 1).toLocaleString("en-US")}-${(start + count).toLocaleString("en-US")}`,
      count,
    };
  });
  const schemas = [...new Set(META_CATALOG.flatMap((row) => row.schema.split("; ").flatMap((value) => value.split(", "))))].filter((schema) => schema !== "—");

  return (
    <main className="seo-report">
      <style>{`
        .seo-report{min-height:100vh;box-sizing:border-box;padding:32px 18px 56px;background:#0b131e;color:#e6edf5;font:14px/1.55 system-ui,sans-serif}
        .seo-report__inner{max-width:1440px;margin:0 auto}
        .seo-report h1,.seo-report h2,.seo-report h3,.seo-report h4{line-height:1.25}
        .seo-report h1{font-size:clamp(2rem,4vw,3rem);margin:.35rem 0}
        .seo-report h2{font-size:1.25rem;margin:0 0 14px}
        .seo-report h3{font-size:1rem;margin:16px 0 8px}
        .seo-report p{color:#b6c4d4}
        .seo-report a{color:#7dd3fc}
        .seo-eyebrow{color:#7dd3fc;font-size:.75rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase}
        .seo-header{display:flex;justify-content:space-between;align-items:flex-start;gap:22px;margin-bottom:20px}
        .seo-header__links{display:flex;gap:12px;flex-wrap:wrap;padding-top:10px}
        .seo-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin:18px 0}
        .seo-card,.seo-panel{border:1px solid #26384d;border-radius:12px;background:#111d2b;padding:16px}
        .seo-card strong{display:block;color:#86efac;font-size:1.75rem}
        .seo-card span{display:block;font-weight:750;margin:3px 0}
        .seo-card small,.seo-muted{color:#9fb0c3}
        .seo-panel{margin:14px 0}
        .seo-table-wrap{overflow-x:auto}
        .seo-report table{width:100%;border-collapse:collapse}
        .seo-report th,.seo-report td{padding:9px 10px;border-bottom:1px solid #26384d;text-align:left;vertical-align:top}
        .seo-report th{color:#c8d6e5;background:#162436;position:sticky;top:0}
        .seo-report code,.seo-code{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:.9em;color:#d4e5fb;overflow-wrap:anywhere}
        .seo-pill{display:inline-block;border:1px solid #35516d;border-radius:999px;padding:3px 8px;margin:2px;color:#c5d6e8}
        .seo-callout{border-left:3px solid #fbbf24;background:#1a2532;padding:10px 12px;color:#e7d8b2}
        .seo-two-col{display:grid;grid-template-columns:repeat(auto-fit,minmax(330px,1fr));gap:14px}
        .seo-report ul{padding-left:20px}.seo-report li{margin:5px 0}
        .seo-report dl{display:grid;grid-template-columns:minmax(140px,190px) 1fr;gap:8px;margin:0}
        .seo-report dd{margin:0;overflow-wrap:anywhere;color:#b6c4d4}
        @media(max-width:720px){.seo-header{display:block}.seo-header__links{padding-bottom:10px}.seo-report{padding:22px 12px 40px}.seo-report dl{grid-template-columns:1fr;gap:2px}.seo-report dd{margin-bottom:8px}}
      `}</style>

      <div className="seo-report__inner">
        <header className="seo-header">
          <div>
            <span className="seo-eyebrow">Internal SEO control center</span>
            <h1>SEO Details</h1>
            <p>Current indexation, sitemap, metadata, crawler policy and structured-data facts for {site.name}.</p>
            <p>Generated {new Date().toISOString()}</p>
          </div>
          <nav className="seo-header__links" aria-label="SEO discovery endpoints">
            <Link href="/sitemap-index.xml">XML sitemap index</Link>
            <Link href="/robots.txt">robots.txt</Link>
            <Link href="/llms.txt">llms.txt</Link>
            <Link href="/sitemap">HTML sitemap</Link>
          </nav>
        </header>

        <div className="seo-grid">
          {[
            ["Canonical sitemap URLs", totalCanonicalUrls, "Non-product pages plus indexable parts"],
            ["Indexable parts", indexableParts.length, "Included in product sitemap chunks"],
            ["Noindex parts", noindexParts, "Still accessible/searchable; excluded from XML sitemap"],
            ["Sitemap files", sitemapChunks.length, `${SITEMAP_CHUNK.toLocaleString("en-US")} product URLs maximum per chunk`],
            ["Indexable brands", indexableBrands.length, `${brands.length - indexableBrands.length} low-volume brands noindex`],
            ["Indexable platforms", indexablePlatforms.length, `${platforms.length - indexablePlatforms.length} low-reference platforms noindex`],
            ["Categories and guides", categories.length + guides.length, `${categories.length} categories; ${guides.length} guides`],
            ["SEO Basic Auth", authConfigured ? "Configured" : "Missing", "Username and password values are never displayed here"],
          ].map(([label, value, detail]) => (
            <article className="seo-card" key={String(label)}>
              <strong>{typeof value === "number" ? value.toLocaleString("en-US") : value}</strong>
              <span>{label}</span>
              <small>{detail}</small>
            </article>
          ))}
        </div>

        <Panel title="How to access and protect this dashboard">
          <ol>
            <li>Set <code>SEO_USER</code> and a strong <code>SEO_PASSWORD</code> in the deployment environment or local <code>.env</code>.</li>
            <li>Both variables are required. If either is missing or Basic Auth credentials are incorrect, the proxy responds with <code>401 Unauthorized</code>.</li>
            <li><code>src/proxy.ts</code> protects <code>/seo-details</code> and all nested paths. Credential comparisons use constant-time equality.</li>
            <li>The page metadata sets <code>noindex, nofollow, nocache, nosnippet</code>; the proxy also sends <code>X-Robots-Tag: noindex, nofollow</code>.</li>
          </ol>
          <p className="seo-callout">robots.txt is crawler guidance, not access control. This dashboard is protected by Basic Auth; do not put credentials in client-side code or commit real passwords.</p>
        </Panel>

        <Panel title="Environment setup and access test">
          <p>Add credentials to the local <code>.env</code> file or your production environment settings:</p>
          <pre className="seo-code">SEO_USER=your_username{"\n"}SEO_PASSWORD=your_strong_password</pre>
          <p>Run <code>npm run dev</code> or <code>npm run build &amp;&amp; npm run start</code>, then open <code>http://localhost:3000/seo-details</code>. Sign in with the configured Basic Auth credentials. Test that unauthenticated access returns 401 and the rendered page includes noindex directives.</p>
        </Panel>

        <Panel title="XML sitemap chunking">
          <p>
            Sitemap index: <Link href="/sitemap-index.xml">{site.domain}/sitemap-index.xml</Link>. Product chunk size is fixed at {SITEMAP_CHUNK.toLocaleString("en-US")} URLs, below the 50,000-URL protocol limit. Chunk 0 contains non-product URLs; chunks 1 onward contain indexable part URLs.
          </p>
          <Table minWidth="820px">
            <thead><tr><th>Chunk ID</th><th>Contents</th><th>URL count</th><th>Endpoint</th><th>Index reference</th></tr></thead>
            <tbody>{chunkRows.map((row) => (
              <tr key={row.id}>
                <td>{row.id}</td><td>{row.scope}</td><td>{row.count.toLocaleString("en-US")}</td>
                <td><Link href={row.url}>{row.url}</Link></td>
                <td>{site.domain}{row.url}</td>
              </tr>
            ))}</tbody>
          </Table>
          <ul>
            <li>URLs come from canonical route paths on {site.domain}; part entries are limited to records with <code>seoIndexable === true</code>.</li>
            <li>Brands with at least 3 parts and platforms with at least 3 matching references enter the XML sitemap. Categories and guides are included.</li>
            <li>Filtered catalogue/entity pages and thin part pages are not included. XML index and chunk endpoints use aligned shared caching.</li>
          </ul>
        </Panel>

        <Panel title="Crawler access policy">
          <p><Link href="/robots.txt">{site.domain}/robots.txt</Link> applies the same crawl policy to the default user agent and the listed AI crawlers.</p>
          <Table minWidth="760px">
            <thead><tr><th>User-agent group</th><th>Policy</th><th>Disallowed paths</th></tr></thead>
            <tbody>
              <tr><td>Default: <code>*</code></td><td>Allow <code>/</code></td><td><code>/api/</code>, <code>/data/</code>, <code>/seo-details</code>, <code>/seo-details/</code></td></tr>
              <tr><td>Named AI crawlers</td><td>Allow <code>/</code>; same disallow list</td><td>{AI_CRAWLERS.map((crawler) => <span className="seo-pill" key={crawler}>{crawler}</span>)}</td></tr>
              <tr><td>Sitemap</td><td colSpan={2}>{site.domain}/sitemap-index.xml</td></tr>
            </tbody>
          </Table>
          <p className="seo-muted">Legacy <code>/products</code> routes are not blocked: crawlers may follow their redirects to canonical <code>/parts</code> URLs.</p>
        </Panel>

        <Panel title="Metadata, canonical and social preview rules">
          <div className="seo-two-col">
            <div>
              <h3>Shared metadata helper</h3>
              <ul>
                <li>Title base is normalized and clipped to a maximum of 48 characters; the root layout adds the <code>| TurboIron</code> title suffix.</li>
                <li>Description is normalized and clipped to 160 characters.</li>
                <li>Canonical paths drop query/hash values and normalize leading/trailing slashes; <code>metadataBase</code> uses {site.domain}.</li>
                <li>Indexable pages allow indexing and following; noindex pages set <code>index: false</code>, <code>follow: true</code>.</li>
                <li>Open Graph defaults to <code>website</code>, with guide details using <code>article</code>; the shared image is <code>/images/og-default.png</code>.</li>
                <li>Twitter cards use <code>summary_large_image</code> and the shared Open Graph image.</li>
              </ul>
            </div>
            <div>
              <h3>Indexation thresholds</h3>
              <ul>
                <li>Parts: <code>seoIndexable</code> must be true.</li>
                <li>Brands: at least 3 associated parts; filtered pages are noindex.</li>
                <li>Platforms: at least 3 matching parts; filtered pages are noindex.</li>
                <li>Categories: indexable canonical category pages; filtered pages are noindex.</li>
                <li>Parts catalogue query variants: noindex to avoid indexing filtered/search URLs.</li>
                <li>Unknown part/brand/category/platform/guide pages return not-found and noindex metadata where applicable.</li>
              </ul>
            </div>
          </div>
        </Panel>

        <Panel title="JSON-LD and content quality gaps">
          <p>Global structured data is emitted site-wide: <code>Organization</code> and <code>WebSite</code>. Page-level schema types detected in the project:</p>
          <div>{schemas.map((schema) => <span className="seo-pill" key={schema}>{schema}</span>)}</div>
          <div className="seo-two-col">
            <div>
              <h3>Guide and part content</h3>
              <ul>
                <li>Guides with verified publication dates: {guidesWithDates} of {guides.length}. No dates are invented for undated guides.</li>
                <li>Part description length: under 40 characters: {descriptionStats.underForty.toLocaleString("en-US")}; 40–79 characters: {descriptionStats.fortyToSeventyNine.toLocaleString("en-US")}; 80+ characters: {descriptionStats.eightyPlus.toLocaleString("en-US")}.</li>
                <li>{noindexParts.toLocaleString("en-US")} part pages are noindex under the current quality gate; enrich with verified details before changing indexability.</li>
              </ul>
            </div>
            <div>
              <h3>Measurement and external evidence</h3>
              <ul>
                <li>Search volume and keyword difficulty require a connected keyword research source; no metrics are fabricated.</li>
                <li>Google Search Console and GA4 are not connected to this local dashboard; clicks, impressions, query positions and RFQ conversions need account access.</li>
                <li>Live response status and Core Web Vitals require production/browser monitoring; sitemap checks verify generated URL structure, not Google indexing outcomes.</li>
                <li>FAQ coverage available in <code>/llms.txt</code>: {faqItems.length} FAQ-page answers; home page FAQs: {homeFaqs.length}.</li>
              </ul>
            </div>
          </div>
        </Panel>

        <Panel title={`Per-page metadata catalog (${META_CATALOG.length} route templates)`}>
          <p>Dynamic route rows show the exact source template; values vary by the specific part, brand, category, platform or guide. Shared defaults and conditional noindex rules are described above.</p>
          <Table minWidth="1500px">
            <thead><tr><th>Route template</th><th>Title</th><th>Meta description</th><th>Canonical</th><th>Robots</th><th>OG type</th><th>JSON-LD schema</th></tr></thead>
            <tbody>{META_CATALOG.map((row) => (
              <tr key={row.route}>
                <td><code>{row.route}</code></td><td>{row.title}</td><td>{row.description}</td><td><code>{row.canonical}</code></td><td>{row.robots}</td><td>{row.og}</td><td>{row.schema}</td>
              </tr>
            ))}</tbody>
          </Table>
        </Panel>

        <Panel title="LLM discovery file">
          <p><Link href="/llms.txt">{site.domain}/llms.txt</Link> is an optional human- and machine-readable overview, not a replacement for XML sitemaps or robots.txt. It includes curated public routes, categories, eligible brands/platforms, guides, FAQ answers and contact information.</p>
          <p>Its route is statically generated with one-hour browser caching and stale-while-revalidate. Crawl/index directives remain controlled by page metadata, robots.txt and HTTP responses.</p>
        </Panel>
      </div>
    </main>
  );
}
