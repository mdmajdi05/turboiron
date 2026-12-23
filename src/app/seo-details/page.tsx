import type { Metadata } from "next";
import Link from "next/link";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import { buildSeoAudit } from "./audit";
import { SeoExplorer } from "./SeoExplorer";
import "./seo-details.css";

const sans = Archivo({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });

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

const number = (value: number) => value.toLocaleString("en-US");

function Table({ children, minWidth = "720px" }: { children: React.ReactNode; minWidth?: string }) {
  return (
    <div className="seo-table-wrap">
      <table style={{ minWidth }}>{children}</table>
    </div>
  );
}

function Panel({
  index,
  title,
  hint,
  children,
}: {
  index: string;
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <details className="seo-panel">
      <summary>
        <span className="seo-panel__index">{index}</span>
        <span className="seo-panel__title">{title}</span>
        {hint && <span className="seo-panel__hint">{hint}</span>}
        <span className="seo-panel__chev" aria-hidden="true">+</span>
      </summary>
      <div className="seo-panel__body">{children}</div>
    </details>
  );
}

export default async function SeoDetailsPage() {
  const audit = await buildSeoAudit();
  const { overview, pages, contact, siteName, domain, generatedAt } = audit;

  const indexableEntities = overview.indexableBrands + overview.totalCategories + overview.indexablePlatforms + overview.totalGuides;

  const stats: { label: string; value: number | string; detail: string; warn?: boolean }[] = [
    {
      label: "Audited pages & templates",
      value: pages.length,
      detail: "Static pages, 19 route templates, brands, categories, platforms, guides and technical endpoints",
    },
    {
      label: "XML sitemap URLs",
      value: overview.sitemapUrlCount,
      detail: `${overview.sitemapChunks.length} chunk files · ${number(overview.sitemapChunkSize)}-URL product chunk limit`,
    },
    {
      label: "Indexable landing pages",
      value: indexableEntities,
      detail: `${overview.indexableBrands} brands · ${overview.totalCategories} categories · ${overview.indexablePlatforms} platforms · ${overview.totalGuides} guides`,
    },
    {
      label: "Low-volume entities noindex",
      value: overview.totalBrands - overview.indexableBrands + overview.noindexPlatforms,
      detail: `${overview.totalBrands - overview.indexableBrands} brands and ${overview.noindexPlatforms} platforms have fewer than 3 references`,
      warn: true,
    },
    {
      label: "Route templates documented",
      value: overview.templateCount,
      detail: "Each row records title, description, canonical, robots, schema and section rules",
    },
    {
      label: "Schema types detected",
      value: overview.schemas.length,
      detail: "Distinct JSON-LD types across route templates, plus global Organization and WebSite",
    },
    {
      label: "AI crawlers named",
      value: overview.aiCrawlers.length,
      detail: "Same allow/disallow rules as the default user agent in robots.txt",
    },
    {
      label: "SEO Basic Auth",
      value: overview.authConfigured ? "Configured" : "Missing",
      detail: "Protects /seo-details and nested paths; credentials are never displayed here",
      warn: !overview.authConfigured,
    },
  ];

  return (
    <div className={`seo-report ${sans.variable} ${mono.variable}`}>
      <div className="seo-report__inner">
        <header className="seo-header">
          <div className="seo-header__main">
            <div className="seo-header__tags">
              <p className="seo-badge">Internal page · not indexed</p>
              <span className="seo-stamp">{siteName} / SEO desk</span>
            </div>
            <h1>Page-wise SEO audit</h1>
            <p className="seo-header__lede">
              Every static page, route template, entity and technical endpoint with its metadata, robots and canonical rules, keywords, section breakdown,
              internal and external linking, and technical SEO details for {domain.replace(/^https?:\/\//, "")}.
            </p>
            <p className="seo-stamp">
              Generated {generatedAt} · {number(pages.length)} audited pages &amp; endpoints · {number(indexableEntities)} indexable landing pages
            </p>
          </div>
          <nav className="seo-header__links" aria-label="SEO discovery endpoints">
            <a href="#page-explorer">Page explorer</a>
            <a href="#technical-reference">Technical reference</a>
            <Link href="/sitemap-index.xml">XML sitemap index</Link>
            <Link href="/robots.txt">robots.txt</Link>
            <Link href="/llms.txt">llms.txt</Link>
            <Link href="/sitemap">HTML sitemap</Link>
          </nav>
        </header>

        <div className="seo-stats" aria-label="SEO overview statistics">
          {stats.map((stat) => (
            <article className={`seo-stat${stat.warn ? " seo-stat--warn" : ""}`} key={stat.label}>
              <strong>{typeof stat.value === "number" ? number(stat.value) : stat.value}</strong>
              <span>{stat.label}</span>
              <small>{stat.detail}</small>
            </article>
          ))}
        </div>

        <SeoExplorer dataset={audit} />

        <section className="seo-tech" id="technical-reference" aria-labelledby="technical-reference-heading">
          <header className="seo-tech-head">
            <p className="seo-kicker">Site-wide technical reference</p>
            <h2 id="technical-reference-heading">Technical SEO, indexing and measurement</h2>
            <p>
              Cross-cutting rules that apply to every page: sitemap chunking, crawler policy, shared metadata defaults, structured data,
              content-quality measurement, access protection and LLM discovery. Expand any panel for the full detail.
            </p>
          </header>

          <div className="seo-panels">
            <Panel index="01" title="How to access and protect this dashboard" hint="Basic Auth + X-Robots-Tag">
              <ol>
                <li>Set <code>SEO_USER</code> and a strong <code>SEO_PASSWORD</code> in the deployment environment or local <code>.env</code>.</li>
                <li>Both variables are required. If either is missing or Basic Auth credentials are incorrect, the proxy responds with <code>401 Unauthorized</code>.</li>
                <li><code>src/proxy.ts</code> protects <code>/seo-details</code> and all nested paths. Credential comparisons use constant-time equality.</li>
                <li>The page metadata sets <code>noindex, nofollow, nocache, nosnippet</code>; the proxy also sends <code>X-Robots-Tag: noindex, nofollow</code>.</li>
              </ol>
              <p className="seo-callout">
                robots.txt is crawler guidance, not access control. This dashboard is protected by Basic Auth; do not put credentials in client-side code or commit real passwords.
              </p>
            </Panel>

            <Panel index="02" title="Environment setup and access test" hint="Local and production">
              <p>Add credentials to the local <code>.env</code> file or your production environment settings:</p>
              <pre className="seo-code">SEO_USER=your_username{"\n"}SEO_PASSWORD=your_strong_password</pre>
              <p>
                Run <code>npm run dev</code> or <code>npm run build &amp;&amp; npm run start</code>, then open{" "}
                <code>http://localhost:3000/seo-details</code>. Sign in with the configured Basic Auth credentials. Test that unauthenticated
                access returns 401 and the rendered page includes noindex directives.
              </p>
            </Panel>

            <Panel index="03" title="XML sitemap chunking" hint={`${overview.sitemapChunks.length} files · ${number(overview.sitemapUrlCount)} URLs`}>
              <p>
                Sitemap index: <Link href="/sitemap-index.xml">{domain}/sitemap-index.xml</Link>. Product chunk size is fixed at{" "}
                {number(overview.sitemapChunkSize)} URLs, below the 50,000-URL protocol limit. Chunk 0 contains non-product URLs; chunks 1 onward
                contain indexable part URLs.
              </p>
              <Table minWidth="820px">
                <thead>
                  <tr>
                    <th>Chunk ID</th>
                    <th>Contents</th>
                    <th>URL count</th>
                    <th>Endpoint</th>
                    <th>Index reference</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.sitemapChunks.map((row) => (
                    <tr key={row.id}>
                      <td>{row.id}</td>
                      <td>{row.scope}</td>
                      <td>{number(row.count)}</td>
                      <td><Link href={row.url}>{row.url}</Link></td>
                      <td>{domain}{row.url}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              <ul>
                <li>URLs come from canonical route paths on {domain}; part entries are limited to records with <code>seoIndexable === true</code>.</li>
                <li>Brands with at least 3 parts and platforms with at least 3 matching references enter the XML sitemap. Categories and guides are included.</li>
                <li>Filtered catalogue/entity pages and thin part pages are not included. XML index and chunk endpoints use aligned shared caching.</li>
              </ul>
            </Panel>

            <Panel index="04" title="Crawler access policy" hint="robots.txt + AI crawler groups">
              <p>
                <Link href="/robots.txt">{domain}/robots.txt</Link> applies the same crawl policy to the default user agent and the listed AI crawlers.
              </p>
              <Table minWidth="760px">
                <thead>
                  <tr>
                    <th>User-agent group</th>
                    <th>Policy</th>
                    <th>Disallowed paths</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Default: <code>*</code></td>
                    <td>Allow <code>/</code></td>
                    <td><code>/api/</code>, <code>/seo-details</code>, <code>/seo-details/</code></td>
                  </tr>
                  <tr>
                    <td>Named AI crawlers</td>
                    <td>Allow <code>/</code>; same disallow list</td>
                    <td>{overview.aiCrawlers.map((crawler) => <span className="seo-pill" key={crawler}>{crawler}</span>)}</td>
                  </tr>
                  <tr>
                    <td>Sitemap</td>
                    <td colSpan={2}>{domain}/sitemap-index.xml</td>
                  </tr>
                </tbody>
              </Table>
              <p className="seo-muted">
                Legacy <code>/products</code> routes are not blocked: crawlers may follow their redirects to canonical <code>/parts</code> URLs.
                API routes under <code>/api/</code> are disallowed and return <code>Cache-Control: no-store</code>.
              </p>
            </Panel>

            <Panel index="05" title="Metadata, canonical and social preview rules" hint="createPageMetadata() defaults">
              <div className="seo-two-col">
                <div>
                  <h3>Shared metadata helper</h3>
                  <ul>
                    <li>Title base is normalized and clipped to a maximum of 48 characters; the root layout adds the <code>| TurboIron</code> title suffix.</li>
                    <li>Description is normalized and clipped to 160 characters.</li>
                    <li>Canonical paths drop query/hash values and normalize leading/trailing slashes; <code>metadataBase</code> uses {domain}.</li>
                    <li>Indexable pages allow indexing and following, with <code>max-image-preview: large</code> and <code>max-snippet: -1</code>.</li>
                    <li>Noindex pages set <code>index: false</code>, <code>follow: true</code> for both standard and Googlebot robots objects.</li>
                    <li>Open Graph defaults to <code>website</code>, with guide details using <code>article</code>; the shared image is <code>/images/og-default.png</code> (1200×630).</li>
                    <li>Twitter cards use <code>summary_large_image</code> and the shared Open Graph image.</li>
                  </ul>
                </div>
                <div>
                  <h3>Indexation thresholds &amp; URL rules</h3>
                  <ul>
                    <li>Parts: <code>seoIndexable</code> must be true; part pages render with <code>force-dynamic</code>.</li>
                    <li>Brands: at least 3 associated parts; filtered brand pages are noindex.</li>
                    <li>Platforms: at least 3 matching parts; filtered platform pages are noindex.</li>
                    <li>Categories: indexable canonical category pages; filtered pages are noindex.</li>
                    <li>Parts catalogue: any query parameter makes <code>/parts</code> noindex to avoid indexing filtered/search URLs.</li>
                    <li>Unknown part/brand/category/platform/guide pages return not-found and noindex metadata where applicable.</li>
                    <li>Legacy <code>/products</code> and <code>/products/[slug]</code> redirect to canonical <code>/parts</code> URLs.</li>
                  </ul>
                </div>
              </div>
            </Panel>

            <Panel index="06" title="JSON-LD and structured data coverage" hint={`${overview.schemas.length} schema types`}>
              <p>
                Global structured data is emitted site-wide from <code>src/app/layout.tsx</code>: <code>Organization</code> and <code>WebSite</code>{" "}
                (with a <code>SearchAction</code> targeting <code>/parts?q=&#123;search_term_string&#125;</code>). Page-level schema types detected across the audit:
              </p>
              <div className="seo-pills">{overview.schemas.map((schema) => <span className="seo-pill" key={schema}>{schema}</span>)}</div>
              <div className="seo-two-col">
                <div>
                  <h3>Where schemas appear</h3>
                  <ul>
                    <li><code>WebPage</code> + <code>HowTo</code> on the home page; <code>HowTo</code> on one guide with howToSteps.</li>
                    <li><code>CollectionPage</code> on catalogue, directory and entity landing pages; brand pages also emit <code>Brand</code>.</li>
                    <li><code>Product</code> on every part page with sku, mpn, brand, category and additionalProperty specs.</li>
                    <li><code>BlogPosting</code> on guides; <code>datePublished</code> only when a verified date exists.</li>
                    <li><code>AboutPage</code>, <code>ContactPage</code> and <code>BreadcrumbList</code> on the relevant pages.</li>
                  </ul>
                </div>
                <div>
                  <h3>Gaps and cautions</h3>
                  <ul>
                    <li>The FAQ page emits <code>WebPage</code> only; no <code>FAQPage</code> JSON-LD is currently emitted.</li>
                    <li>The HTML sitemap emits <code>BreadcrumbList</code> only, with no <code>CollectionPage</code>.</li>
                    <li>Do not invent ratings, prices, stock or review data in Product schema; all commercial terms are confirmed by quote.</li>
                    <li>The internal <code>/seo-details</code> page is noindexed and never enters structured data or sitemaps.</li>
                  </ul>
                </div>
              </div>
            </Panel>

            <Panel index="07" title="Guide dates, FAQ coverage and content notes" hint={`${overview.guidesWithDates} of ${overview.totalGuides} guides dated`}>
              <ul>
                <li>Guides with verified publication dates: {overview.guidesWithDates} of {overview.totalGuides}. No dates are invented for undated guides.</li>
                <li>FAQ-page answers listed in <code>/llms.txt</code>: {number(overview.faqCounts.page)}; home page FAQs: {number(overview.faqCounts.home)}.</li>
                <li>
                  FAQ groups:{" "}
                  {overview.faqCounts.groups.map((group) => `${group.label} (${group.count})`).join(" · ")}.
                </li>
                <li>Low-volume brand and platform landing pages stay noindex until they meet the minimum reference threshold; canonical entity URLs remain linked from their directories.</li>
              </ul>
            </Panel>

            <Panel index="08" title="Measurement and external evidence" hint="Not connected locally">
              <ul>
                <li>Search volume and keyword difficulty require a connected keyword research source; no metrics are fabricated.</li>
                <li>Google Search Console and GA4 are not connected to this local dashboard; clicks, impressions, query positions and RFQ conversions need account access.</li>
                <li>Live response status and Core Web Vitals require production/browser monitoring; sitemap checks verify generated URL structure, not Google indexing outcomes.</li>
                <li>
                  Analytics tags installed in the root layout: Google Tag Manager (<code>GTM-K6S8F99M</code>) and Microsoft Clarity (<code>zuz4atqzy8</code>), both loaded <code>afterInteractive</code>.
                </li>
                <li>Contact sales: {contact.salesEmail} · {contact.phone} · {contact.address}.</li>
              </ul>
            </Panel>

            <Panel index="09" title="LLM discovery file" hint="/llms.txt">
              <p>
                <Link href="/llms.txt">{domain}/llms.txt</Link> is an optional human- and machine-readable overview, not a replacement for XML
                sitemaps or robots.txt. It includes curated public routes, categories, eligible brands/platforms, guides, FAQ answers and contact
                information.
              </p>
              <p>
                Its route is statically generated with one-hour browser caching and stale-while-revalidate. Crawl/index directives remain controlled by
                page metadata, robots.txt and HTTP responses.
              </p>
            </Panel>
          </div>
        </section>

        <footer className="seo-footer">
          <span>{siteName} internal SEO deliverable</span>
          <span>Protected route · noindex · do not share externally</span>
        </footer>
      </div>
    </div>
  );
}
