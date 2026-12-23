import "server-only";
import {
  getBrands,
  getCategories,
  getFaqGroups,
  getGuides,
  getPlatforms,
  getSearchIndex,
  getSiteConfig,
  getSiteContent,
} from "@/lib/data";
import { generateSitemaps, pageEntries, SITEMAP_CHUNK } from "@/lib/sitemap";
import {
  safeMetaDescription,
  titleWithBrand,
  uniqueKeywords,
  type AuditDataset,
  type AuditFact,
  type AuditLink,
  type AuditSection,
  type PageAudit,
  type SitemapChunkAudit,
} from "@/lib/seo-audit";
import type { Brand, Category, FAQ, Guide, Platform, SiteConfig } from "@/types";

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

type StaticSpec = {
  id: string;
  route: string;
  name: string;
  pageType?: string;
  rawTitle: string;
  rawDescription: string;
  h1: string;
  robots?: string;
  indexable?: boolean;
  inSitemap?: boolean;
  ogType?: string;
  schema: string;
  keywords: string[];
  description: string;
  sections: AuditSection[];
  internalLinks: AuditLink[];
  externalLinks?: AuditLink[];
  technical: AuditFact[];
  notes?: string;
};

function whatsappLink(site: SiteConfig): AuditLink {
  return { href: site.contact.whatsappUrl, label: "WhatsApp Sales Desk", note: "Global footer link" };
}

const GLOBAL_CHROME = "Shared header navigation (7 links), footer columns, quote modal provider and contact assistant are rendered by src/app/layout.tsx.";

function buildStaticPage(spec: StaticSpec, site: SiteConfig): PageAudit {
  return {
    id: spec.id,
    group: "Static pages",
    pageType: spec.pageType ?? "Static page",
    route: spec.route,
    name: spec.name,
    metaTitle: titleWithBrand(spec.rawTitle),
    metaDescription: safeMetaDescription(spec.rawDescription),
    h1: spec.h1,
    canonical: `${site.domain}${spec.route === "/" ? "/" : spec.route}`,
    robots: spec.robots ?? "index, follow",
    indexable: spec.indexable ?? true,
    inSitemap: spec.inSitemap ?? true,
    ogType: spec.ogType ?? "website",
    schema: spec.schema,
    keywords: uniqueKeywords(spec.keywords),
    description: spec.description,
    sections: spec.sections,
    internalLinks: spec.internalLinks,
    externalLinks: spec.externalLinks?.length ? spec.externalLinks : [whatsappLink(site)],
    technical: spec.technical,
    notes: spec.notes,
  };
}

function staticPageSpecs(site: SiteConfig, faqGroups: Record<string, FAQ[]>): StaticSpec[] {
  const homeFaqs = faqGroups.home?.length ?? 0;
  const defaultFaqs = faqGroups.default?.length ?? 0;
  const staticFaqs = faqGroups.static?.length ?? 0;
  const faqPageFaqs = faqGroups.faqPage?.length ?? 0;

  return [
    {
      id: "static-home",
      route: "/",
      name: "Home — Gas turbine & industrial spare parts",
      rawTitle: "Gas Turbine & Industrial Spare Parts Sourcing",
      rawDescription:
        "Find gas turbine and industrial spare parts by OEM part number, manufacturer or equipment reference. Send your requirement to TurboIron for a quotation.",
      h1: "Industrial spare parts, sourced around your exact requirement",
      schema: "WebPage, HowTo; global Organization, WebSite",
      keywords: [
        "gas turbine spare parts",
        "industrial spare parts",
        "OEM part number search",
        "NSN",
        "CAGE code",
        "turbine components",
        "part sourcing",
        "request for quotation",
        "TurboIron",
      ],
      description:
        "Primary landing page combining part-number search, manufacturer references, component categories, industry applications, sourcing process, guides, FAQs and the enquiry form.",
      sections: [
        { name: "1. Hero", detail: "Headline, lede, GlobalSearch part-number search, browse-parts and request-quote CTAs, quote-confirmation note and illustrative turbine cross-section SVG." },
        { name: "2. Manufacturer references marquee", detail: "Animated marquee of 37 brand tiles (duplicated for the loop; duplicate half is aria-hidden and removed from tab order)." },
        { name: "3. Value proposition cards", detail: "Four cards from site-content home.valueCards with CardEmblem icons." },
        { name: "4. About TurboIron band", detail: "Sourcing overview copy, links to /about and /services, plus four highlight cards." },
        { name: "5. Component categories", detail: "Nine primary category cards linking to /categories/[slug]." },
        { name: "6. Industry applications", detail: "Four sector cards linking to /platforms, /categories, /brands and /parts." },
        { name: "7. Sourcing support / services", detail: "Six service cards from site content with a link to /services." },
        { name: "8. How it works", detail: "Four dark-band process steps from home.processSteps; emits HowTo JSON-LD." },
        { name: "9. Manufacturers directory", detail: "Brand wordmarks grouped into six equipment groups; links to every /brands/[slug]." },
        { name: "10. Why TurboIron", detail: "Three benefit items from home.benefits." },
        { name: "11. Procurement resources", detail: "First three guides from data/guides.json with links to /blog/[slug] and /blog." },
        { name: "12. FAQs", detail: `Home FAQ accordion with ${homeFaqs} answers.` },
        { name: "13. Contact section", detail: "Sales email, phone and Houston address channel cards plus the GetInTouchForm enquiry form." },
        { name: "14. RFQ CTA band", detail: "Closing multi-OEM BOM callout with quote button and link to /parts." },
      ],
      internalLinks: [
        { href: "/parts", label: "Browse parts", note: "Hero CTA, sector card, RFQ CTA" },
        { href: "/brands", label: "Explore brands / All manufacturers", note: "Marquee heading + directory heading" },
        { href: "/categories", label: "Browse categories" },
        { href: "/platforms", label: "Turbine platforms", note: "Industry sector card" },
        { href: "/directory", label: "Explore directory", note: "Industry section" },
        { href: "/about", label: "More about us" },
        { href: "/services", label: "Sourcing support / Explore sourcing support" },
        { href: "/blog", label: "All guides" },
        { href: "/faq", label: "All FAQs" },
        { href: "/contact", label: "Contact + enquiry form section" },
        { href: "/brands/{slug}", label: "37 brand page links", note: "Marquee and manufacturers directory" },
        { href: "/categories/{slug}", label: "9 primary category links" },
        { href: "/blog/{slug}", label: "3 featured guide links" },
      ],
      externalLinks: [
        { href: `mailto:${site.contact.salesEmail}`, label: "Sales enquiries email" },
        { href: `tel:${site.contact.phone.replace(/[^+0-9]/g, "")}`, label: "Phone / WhatsApp" },
        whatsappLink(site),
      ],
      technical: [
        { label: "Rendering", value: "Static server component; data loaded server-side via cached readers in src/lib/data.ts." },
        { label: "Metadata source", value: "Static metadata export in src/app/page.tsx via createPageMetadata()." },
        { label: "Structured data", value: "WebPage with speakable specification + HowTo; global Organization & WebSite JSON-LD from layout." },
        { label: "Sitemap", value: "Included in chunk 0 (/sitemaps/0.xml)." },
        { label: "Canonical", value: `${site.domain}/` },
        { label: "Open Graph / Twitter", value: "og:type=website; /images/og-default.png 1200×630; summary_large_image card." },
        { label: "Interactive islands", value: "GlobalSearch, brand marquee links, FAQ accordion, GetInTouchForm, QuoteButton." },
        { label: "Global chrome", value: GLOBAL_CHROME },
        { label: "HTML language", value: "en" },
      ],
      notes: "Order of sections is validated by scripts/check-seo.mjs (hero → marquee → value sections).",
    },
    {
      id: "static-parts",
      route: "/parts",
      name: "Parts catalogue",
      rawTitle: "Gas Turbine & Industrial Spare Parts",
      rawDescription:
        "Search industrial spare parts by OEM part number, manufacturer, NSN, CAGE code or equipment platform and request a quotation.",
      h1: "Parts catalogue",
      robots: "index, follow (any query parameter present → noindex, follow)",
      schema: "WebPage, CollectionPage; BreadcrumbList; global Organization, WebSite",
      keywords: [
        "parts catalogue",
        "search spare parts",
        "OEM part number",
        "NSN search",
        "CAGE code search",
        "gas turbine parts",
        "industrial parts",
        "filter parts",
      ],
      description:
        "Searchable, filterable and paginated catalogue of industrial and gas turbine spare parts. Filtered and paginated query URLs are noindex to keep indexing focused on the clean catalogue URL.",
      sections: [
        { name: "Breadcrumb & JSON-LD", detail: "Home › Parts breadcrumb with WebPage and CollectionPage structured data." },
        { name: "Catalogue intro", detail: "Eyebrow, H1, description and Request custom BOM quote button linking to /contact." },
        { name: "Toolbar", detail: "Result count summary and current page indicator." },
        { name: "Filter sidebar", detail: "Client component with text search (part number/OEM), category checkboxes (expand/collapse), brand checkboxes (expand/collapse) and reset to /parts." },
        { name: "Part results grid", detail: "PartCard cards with quote button opening the shared quote modal." },
        { name: "Pagination", detail: "Page navigation preserving active filters (up to 100,000 page clamp in public API)." },
        { name: `Parts catalogue FAQs`, detail: `Accordion using the default FAQ group (${defaultFaqs} answers).` },
      ],
      internalLinks: [
        { href: "/", label: "Home (breadcrumb)" },
        { href: "/contact", label: "Request custom BOM quote" },
        { href: "/parts", label: "Reset filters" },
        { href: "/parts?q={search_term_string}", label: "WebSite SearchAction target" },
        { href: "/parts?category={slug}", label: "Category filter URL pattern" },
        { href: "/parts?brand={slug}", label: "Brand filter URL pattern" },
        { href: "/parts?platform={slug}", label: "Platform filter URL pattern" },
        { href: "/parts/{slug}", label: "Part card links (dynamic results)" },
      ],
      technical: [
        { label: "Rendering", value: "Server component reading searchParams per request; filter sidebar is a client island." },
        { label: "Metadata source", value: "generateMetadata() reads searchParams and sets noindex when any filter/query parameter exists." },
        { label: "Canonical", value: `${site.domain}/parts (query parameters stripped by createPageMetadata()).` },
        { label: "Structured data", value: "WebPage + CollectionPage + global Organization/WebSite." },
        { label: "Sitemap", value: "Included in chunk 0; filtered query URLs are not included." },
        { label: "APIs", value: "Client filter/search can call /api/parts (60 req/min/IP) and /api/search (60 req/min/IP) — both no-store." },
        { label: "Pagination", value: "Query parameter page; filtered pages remain noindex." },
        { label: "Global chrome", value: GLOBAL_CHROME },
      ],
      notes: "No result-count or filter URL variants are indexable; keep the clean /parts URL as canonical.",
    },
    {
      id: "static-categories",
      route: "/categories",
      name: "Categories directory",
      rawTitle: "Industrial Spare Parts Categories",
      rawDescription:
        "Explore gas turbine and industrial component categories, from turbine assemblies and controls to valves, pumps and instrumentation.",
      h1: "Parts categories",
      schema: "CollectionPage; BreadcrumbList; global Organization, WebSite",
      keywords: [
        "industrial spare parts categories",
        "gas turbine component categories",
        "turbine parts",
        "valves and actuators",
        "automation controls",
        "instrumentation",
        "seals and filters",
        "compressor parts",
      ],
      description:
        "Directory of all 31 component categories, sorted with primary categories first, each linking to a category landing page with FAQ content below.",
      sections: [
        { name: "Breadcrumb & JSON-LD", detail: "Home › Categories breadcrumb plus CollectionPage structured data." },
        { name: "Taxonomy hero", detail: "Eyebrow, H1, intro and two hero stat boxes." },
        { name: "Category grid", detail: "Polished directory cards for all 31 categories (primary category cards tagged) linking to /categories/[slug]." },
        { name: `Category FAQs`, detail: `Accordion rendered from the static FAQ group (${staticFaqs} answers).` },
      ],
      internalLinks: [
        { href: "/", label: "Home (breadcrumb)" },
        { href: "/categories/{slug}", label: "31 category landing pages" },
        { href: "/parts", label: "Global navigation" },
        { href: "/faq", label: "Global navigation / footer" },
      ],
      technical: [
        { label: "Rendering", value: "Static server component reading data/categories.json." },
        { label: "Metadata source", value: "Static metadata export via createPageMetadata()." },
        { label: "Structured data", value: "CollectionPage + BreadcrumbList + global Organization/WebSite." },
        { label: "Sitemap", value: "Included in chunk 0; all 31 /categories/[slug] pages also included." },
        { label: "Canonical", value: `${site.domain}/categories` },
        { label: "Global chrome", value: GLOBAL_CHROME },
      ],
    },
    {
      id: "static-brands",
      route: "/brands",
      name: "Brands directory",
      rawTitle: "OEM Brands and Industrial Spare Parts Manufacturers",
      rawDescription:
        "Browse TurboIron manufacturer references by equipment group. Find related gas turbine and industrial component references and request a quotation.",
      h1: "Find parts by manufacturer",
      schema: "CollectionPage; BreadcrumbList; global Organization, WebSite",
      keywords: [
        "OEM brands",
        "industrial spare parts manufacturers",
        "gas turbine OEM parts",
        "manufacturer directory",
        "GE parts",
        "Siemens parts",
        "Honeywell parts",
        "Woodward parts",
      ],
      description:
        "Searchable manufacturer directory grouped into six equipment groups. The client-side BrandDirectory filter searches brands by name and each row links to a brand landing page.",
      sections: [
        { name: "Breadcrumb & JSON-LD", detail: "Home › Brands breadcrumb plus CollectionPage structured data." },
        { name: "Taxonomy hero", detail: "Eyebrow, H1, intro and two hero stat boxes." },
        { name: "Brand directory", detail: "Client component with brand search, clear button, group headers with icons and descriptions, and brand rows sorted by reference count." },
        { name: `Manufacturer FAQs`, detail: `FAQ accordion using the static FAQ group (${staticFaqs} answers).` },
      ],
      internalLinks: [
        { href: "/", label: "Home (breadcrumb)" },
        { href: "/brands/{slug}", label: "37 brand landing pages" },
        { href: "/parts", label: "Global navigation" },
        { href: "/faq", label: "Global navigation / footer" },
      ],
      technical: [
        { label: "Rendering", value: "Static server component with BrandDirectory client island for filtering." },
        { label: "Metadata source", value: "Static metadata export via createPageMetadata()." },
        { label: "Structured data", value: "CollectionPage + BreadcrumbList + global Organization/WebSite." },
        { label: "Sitemap", value: "Included in chunk 0; only brands with 3+ references appear in the sitemap (32 of 37)." },
        { label: "Canonical", value: `${site.domain}/brands` },
        { label: "Global chrome", value: GLOBAL_CHROME },
      ],
    },
    {
      id: "static-platforms",
      route: "/platforms",
      name: "Equipment platforms directory",
      rawTitle: "Gas Turbine Equipment Platforms",
      rawDescription: "Explore turbine equipment platforms and related industrial component references.",
      h1: "Turbine platforms and systems",
      schema: "CollectionPage; BreadcrumbList; global Organization, WebSite",
      keywords: [
        "gas turbine platforms",
        "turbine equipment platforms",
        "LM2500",
        "LM6000",
        "GE frame turbines",
        "Siemens turbines",
        "Solar Turbines",
        "turbine spare parts",
      ],
      description:
        "Platform directory grouped by equipment family, including aeroderivative and heavy-duty gas turbines, hot gas path systems, controls and aviation test equipment. Rendered through DirectoryLinkCard grids.",
      sections: [
        { name: "Breadcrumb & JSON-LD", detail: "Home › Platforms breadcrumb plus CollectionPage structured data." },
        { name: "Page intro", detail: "Eyebrow, H1 and guidance to include exact model/configuration in a quotation request." },
        { name: "Platform groups", detail: "Groups all 136 platforms by platform.group (9 groups) using directory cards linking to /platforms/[slug]." },
        { name: "Platform FAQs", detail: `FAQ accordion using the static FAQ group (${staticFaqs} answers).` },
      ],
      internalLinks: [
        { href: "/", label: "Home (breadcrumb)" },
        { href: "/platforms/{slug}", label: "136 platform landing pages" },
        { href: "/parts", label: "Global navigation" },
        { href: "/faq", label: "Global navigation / footer" },
      ],
      technical: [
        { label: "Rendering", value: "Static server component reading data/platforms.json." },
        { label: "Metadata source", value: "Static metadata export via createPageMetadata()." },
        { label: "Structured data", value: "CollectionPage + BreadcrumbList + global Organization/WebSite." },
        { label: "Sitemap", value: "Included in chunk 0; only platforms with 3+ matching parts appear (32 of 136)." },
        { label: "Canonical", value: `${site.domain}/platforms` },
        { label: "Global chrome", value: GLOBAL_CHROME },
      ],
    },
    {
      id: "static-blog",
      route: "/blog",
      name: "Blog / procurement guides index",
      rawTitle: "Industrial Procurement & Turbine Spare Parts Guides",
      rawDescription:
        "Practical reference guides for gas turbine components, part identification, industrial spare-parts RFQs and maintenance procurement.",
      h1: "Industrial procurement & technical guides",
      schema: "CollectionPage; BreadcrumbList; global Organization, WebSite",
      keywords: [
        "turbine spare parts guides",
        "industrial procurement guides",
        "RFQ guide",
        "part identification",
        "NSN CAGE code",
        "gas turbine maintenance",
        "outage procurement checklist",
      ],
      description:
        "Knowledge-centre index presenting the six procurement and part-identification guides, with a featured guide card, remaining guide cards and FAQ section.",
      sections: [
        { name: "Breadcrumb & JSON-LD", detail: "Home › Blog breadcrumb plus CollectionPage structured data." },
        { name: "Blog hero", detail: "Eyebrow, H1, intro copy and two reading/format stat pills." },
        { name: "Featured guide split card", detail: "First guide in data/guides.json presented as a split editorial card with reading time and category." },
        { name: "Guide card grid", detail: "Remaining guides shown as cards with category, reading time, title, excerpt and link to /blog/[slug]." },
        { name: `Guide index FAQs`, detail: `FAQ accordion using the static FAQ group (${staticFaqs} answers).` },
      ],
      internalLinks: [
        { href: "/", label: "Home (breadcrumb)" },
        { href: "/blog/{slug}", label: "6 guide detail pages" },
        { href: "/parts", label: "Global navigation / sidebar CTA" },
        { href: "/contact", label: "Global navigation / quote CTA" },
      ],
      technical: [
        { label: "Rendering", value: "Static server component reading data/guides.json." },
        { label: "Metadata source", value: "Static metadata export via createPageMetadata()." },
        { label: "Structured data", value: "CollectionPage + BreadcrumbList + global Organization/WebSite." },
        { label: "Sitemap", value: "Included in chunk 0 along with all 6 guide URLs." },
        { label: "Canonical", value: `${site.domain}/blog` },
        { label: "Global chrome", value: GLOBAL_CHROME },
      ],
    },
    {
      id: "static-about",
      route: "/about",
      name: "About TurboIron",
      rawTitle: "About TurboIron | Industrial Parts Sourcing",
      rawDescription:
        "Learn about TurboIron’s quote-led sourcing support for gas turbine and industrial spare parts, OEM references and multi-manufacturer requirements.",
      h1: "Industrial spare-parts sourcing built around your exact requirement",
      schema: "AboutPage; BreadcrumbList; global Organization, WebSite",
      keywords: [
        "about TurboIron",
        "industrial parts sourcing",
        "gas turbine spare parts sourcing",
        "Houston sourcing desk",
        "multi-OEM procurement",
        "quote-led sourcing",
      ],
      description:
        "Company and sourcing-model overview: business focus, quality approach, supported equipment and industries, sourcing process, reasons to work with TurboIron, direct contact channels and FAQs.",
      sections: [
        { name: "Split hero", detail: "About pill, H1, intro, Request a quote and Browse parts CTAs, plus a three-row sourcing highlights aside." },
        { name: "Quick answer callout", detail: "QuickAnswerBox summarising how TurboIron supports buyers." },
        { name: "Focus & quality bento", detail: "Two cards covering business focus and quality/reliability statements." },
        { name: "Capabilities & industries", detail: "Industry chips from navigation data plus four focus-area cards." },
        { name: "Sourcing approach timeline", detail: "Four-step approach process from site-content about.approachSteps." },
        { name: "Why work with TurboIron", detail: "Advantage checklist from about.whyItems." },
        { name: "Direct contact CTA", detail: "Contact cards for sales email, general email, phone and Houston address; quote and contact-form buttons." },
        { name: "FAQs", detail: `FAQ accordion using the static FAQ group (${staticFaqs} answers).` },
      ],
      internalLinks: [
        { href: "/", label: "Home (breadcrumb)" },
        { href: "/parts", label: "Browse parts" },
        { href: "/contact", label: "Open contact form" },
        { href: "/services", label: "Global navigation" },
        { href: "/directory", label: "Global navigation" },
      ],
      externalLinks: [
        { href: `mailto:${site.contact.salesEmail}`, label: "Sales enquiries email" },
        { href: `mailto:${site.contact.generalEmail}`, label: "General enquiries email" },
        { href: `tel:${site.contact.phone.replace(/[^+0-9]/g, "")}`, label: "Phone" },
        whatsappLink(site),
      ],
      technical: [
        { label: "Rendering", value: "Static server component reading site-content.json and navigation data." },
        { label: "Metadata source", value: "Static metadata export via createPageMetadata()." },
        { label: "Structured data", value: "AboutPage JSON-LD with @id /about#webpage + BreadcrumbList + global Organization/WebSite." },
        { label: "Sitemap", value: "Included in chunk 0." },
        { label: "Canonical", value: `${site.domain}/about` },
        { label: "Global chrome", value: GLOBAL_CHROME },
      ],
    },
    {
      id: "static-services",
      route: "/services",
      name: "Services / sourcing support",
      rawTitle: "Industrial Spare Parts Sourcing Support",
      rawDescription:
        "Explore TurboIron sourcing support for industrial spare parts, technical references, documentation requests and delivery coordination.",
      h1: "Services for industrial spare-part enquiries",
      schema: "WebPage; BreadcrumbList; global Organization, WebSite",
      keywords: [
        "industrial spare parts sourcing",
        "part sourcing service",
        "part reference review",
        "documentation requests",
        "multi-OEM bill of materials",
        "delivery and export coordination",
      ],
      description:
        "Service overview listing six sourcing support areas: part sourcing, part-reference review, documentation requests, delivery/export coordination, multi-OEM BOM handling and sourcing support.",
      sections: [
        { name: "Breadcrumb & JSON-LD", detail: "Home › Services breadcrumb plus WebPage structured data." },
        { name: "Page intro", detail: "Eyebrow, H1 and a summary of the quote-based catalogue and multi-OEM support." },
        { name: "Service grid", detail: "Six service cards from site-content services with icons, titles and descriptions." },
        { name: "Service FAQs", detail: `FAQ accordion using the static FAQ group (${staticFaqs} answers).` },
      ],
      internalLinks: [
        { href: "/", label: "Home (breadcrumb)" },
        { href: "/contact", label: "Global navigation / quote CTA" },
        { href: "/parts", label: "Global navigation" },
      ],
      technical: [
        { label: "Rendering", value: "Static server component reading site-content.json." },
        { label: "Metadata source", value: "Static metadata export via createPageMetadata()." },
        { label: "Structured data", value: "WebPage JSON-LD with @id /services#webpage + BreadcrumbList + global Organization/WebSite." },
        { label: "Sitemap", value: "Included in chunk 0 (listed in footer-sitemap indexablePages)." },
        { label: "Canonical", value: `${site.domain}/services` },
        { label: "Global chrome", value: GLOBAL_CHROME },
      ],
    },
    {
      id: "static-faq",
      route: "/faq",
      name: "Frequently asked questions",
      rawTitle: "Industrial Spare Parts FAQs",
      rawDescription:
        "Answers for industrial buyers about part identification, OEM references, quotations, documentation, compatibility and delivery coordination.",
      h1: "Frequently asked questions",
      schema: "WebPage; BreadcrumbList; global Organization, WebSite",
      keywords: [
        "industrial spare parts FAQ",
        "part identification questions",
        "quotation process",
        "documentation requests",
        "OEM references",
        "compatibility review",
      ],
      description:
        "FAQ page with a two-column layout: guidance on preparing a clear part enquiry and an accordion of frequently asked questions.",
      sections: [
        { name: "Breadcrumb & JSON-LD", detail: "Home › FAQs breadcrumb plus WebPage structured data." },
        { name: "Page intro", detail: "Eyebrow, H1 and summary of the page purpose." },
        { name: "Enquiry guidance + FAQ accordion", detail: `Two-column layout with introductory guidance and the FAQ accordion (${faqPageFaqs} FAQ-page answers).` },
      ],
      internalLinks: [
        { href: "/", label: "Home (breadcrumb)" },
        { href: "/contact", label: "Global navigation / quote CTA" },
        { href: "/parts", label: "Global navigation" },
      ],
      technical: [
        { label: "Rendering", value: "Static server component reading faqs.json group faqPage." },
        { label: "Metadata source", value: "Static metadata export via createPageMetadata()." },
        { label: "Structured data", value: "WebPage JSON-LD only; no FAQPage JSON-LD is currently emitted on this page." },
        { label: "Sitemap", value: "Included in chunk 0." },
        { label: "Canonical", value: `${site.domain}/faq` },
        { label: "LLM discovery", value: "The faqPage answers are included in /llms.txt." },
        { label: "Global chrome", value: GLOBAL_CHROME },
      ],
      notes: "Content is visible and included in llms.txt, but FAQPage structured data is not emitted; adding it would require an explicit decision on eligible Q&A pairs.",
    },
    {
      id: "static-contact",
      route: "/contact",
      name: "Contact TurboIron",
      rawTitle: "Contact TurboIron",
      rawDescription:
        "Contact TurboIron sales about gas turbine and industrial spare parts, part references and sourcing requirements.",
      h1: "Let’s discuss your sourcing requirement",
      schema: "ContactPage; BreadcrumbList; global Organization, WebSite",
      keywords: [
        "contact TurboIron",
        "industrial spare parts enquiry",
        "request a quote",
        "sales email",
        "Houston sourcing desk",
        "contact form",
      ],
      description:
        "Contact hub with direct channel cards (sales email, general email, phone, WhatsApp), a validated contact form, office address/checklist sidebar and contact FAQs.",
      sections: [
        { name: "Breadcrumb & JSON-LD", detail: "Home › Contact breadcrumb plus ContactPage structured data with Organization contact points." },
        { name: "Contact hero", detail: "Eyebrow, H1, intro and Request a quote CTA." },
        { name: "Direct contact channels", detail: "Four channel cards: sales email, general email, phone and WhatsApp." },
        { name: "Enquiry form card", detail: "GetInTouchForm client form with fields, validation and Turnstile field." },
        { name: "Contact sidebar", detail: "Houston office address, service note and a checklist of helpful enquiry details." },
        { name: "Contact FAQs", detail: `FAQ accordion using the static FAQ group (${staticFaqs} answers).` },
      ],
      internalLinks: [
        { href: "/", label: "Home (breadcrumb)" },
        { href: "/parts", label: "Global navigation" },
        { href: "/faq", label: "Global navigation / footer" },
      ],
      externalLinks: [
        { href: `mailto:${site.contact.salesEmail}`, label: "Sales enquiries email" },
        { href: `mailto:${site.contact.generalEmail}`, label: "General enquiries email" },
        { href: `tel:${site.contact.phone.replace(/[^+0-9]/g, "")}`, label: "Call TurboIron" },
        { href: site.contact.whatsappUrl, label: "WhatsApp", note: "Contact channel card + global footer" },
      ],
      technical: [
        { label: "Rendering", value: "Static server component with GetInTouchForm client island." },
        { label: "Metadata source", value: "Static metadata export via createPageMetadata()." },
        { label: "Structured data", value: "ContactPage JSON-LD with Organization email, telephone, PostalAddress and ContactPoint entries + BreadcrumbList." },
        { label: "Sitemap", value: "Included in chunk 0." },
        { label: "Forms", value: "POST /api/contact — Zod validation, honeypot, time token, Turnstile verification, 5 requests / 10 minutes / IP." },
        { label: "Canonical", value: `${site.domain}/contact` },
        { label: "Global chrome", value: GLOBAL_CHROME },
      ],
    },
    {
      id: "static-directory",
      route: "/directory",
      name: "Parts directory",
      rawTitle: "Industrial Parts Directory",
      rawDescription: "Explore industrial spare parts by component category, manufacturer and gas turbine equipment platform.",
      h1: "Find parts by category, manufacturer or platform",
      schema: "CollectionPage; BreadcrumbList; global Organization, WebSite",
      keywords: [
        "industrial parts directory",
        "browse parts by category",
        "browse parts by manufacturer",
        "turbine platform directory",
        "gas turbine parts",
      ],
      description:
        "Overview directory with three cards linking to primary component categories, manufacturers and turbine equipment platforms, plus FAQs.",
      sections: [
        { name: "Breadcrumb & JSON-LD", detail: "Home › Directory breadcrumb plus CollectionPage structured data." },
        { name: "Page intro", detail: "Eyebrow, H1 and intro copy." },
        { name: "Overview grid", detail: "Three overview cards: nine primary categories, first 12 manufacturers and first 12 grouped platforms, each with an all-items link." },
        { name: "Directory FAQs", detail: `FAQ accordion using the static FAQ group (${staticFaqs} answers).` },
      ],
      internalLinks: [
        { href: "/", label: "Home (breadcrumb)" },
        { href: "/categories", label: "All categories" },
        { href: "/brands", label: "All manufacturers" },
        { href: "/platforms", label: "All platforms" },
        { href: "/categories/{slug}", label: "9 primary category links" },
        { href: "/brands/{slug}", label: "12 manufacturer links" },
        { href: "/platforms/{slug}", label: "12 platform links" },
      ],
      technical: [
        { label: "Rendering", value: "Static server component reading brands, categories and platforms." },
        { label: "Metadata source", value: "Static metadata export via createPageMetadata()." },
        { label: "Structured data", value: "CollectionPage + BreadcrumbList + global Organization/WebSite." },
        { label: "Sitemap", value: "Included in chunk 0 (listed in footer-sitemap indexablePages)." },
        { label: "Canonical", value: `${site.domain}/directory` },
        { label: "Global chrome", value: GLOBAL_CHROME },
      ],
    },
    {
      id: "static-sitemap",
      route: "/sitemap",
      name: "HTML sitemap",
      rawTitle: "HTML Sitemap | TurboIron",
      rawDescription:
        "Complete HTML sitemap of TurboIron pages, component categories, OEM manufacturers, turbine platforms, and technical procurement guides.",
      h1: "HTML Sitemap",
      schema: "BreadcrumbList; global Organization, WebSite",
      keywords: ["HTML sitemap", "site index", "TurboIron pages", "categories index", "brand index", "platform index", "guides index"],
      description:
        "Human-readable HTML sitemap organised into five link groups: main pages, product categories, OEM manufacturers, turbine platforms and procurement guides.",
      sections: [
        { name: "Breadcrumb", detail: "Home › HTML Sitemap breadcrumb with BreadcrumbList JSON-LD." },
        { name: "Hero banner", detail: "Eyebrow, H1, description and stat boxes for total HTML links and section count." },
        { name: "Main pages card", detail: "Unique main pages assembled from footer sitemap company/catalogue/indexablePages plus Home." },
        { name: "Product categories card", detail: "All 31 categories sorted alphabetically with labels and paths." },
        { name: "OEM manufacturers card", detail: "Indexable brands (count >= 3) sorted alphabetically with labels and paths." },
        { name: "Turbine platforms card", detail: "Indexable platforms (partCount >= 3) sorted alphabetically with labels and paths." },
        { name: "Guides card", detail: "All 6 procurement guides with labels and paths." },
      ],
      internalLinks: [
        { href: "/", label: "Home (breadcrumb)" },
        { href: "/sitemap-index.xml", label: "XML sitemap index", note: "Global footer/navigation links" },
        { href: "/categories/{slug}", label: "31 category links" },
        { href: "/brands/{slug}", label: "32 indexable brand links" },
        { href: "/platforms/{slug}", label: "32 indexable platform links" },
        { href: "/blog/{slug}", label: "6 guide links" },
      ],
      technical: [
        { label: "Rendering", value: "Static server component reading footer sitemap plus entity data." },
        { label: "Metadata source", value: "Static metadata export via createPageMetadata()." },
        { label: "Structured data", value: "BreadcrumbList only (no CollectionPage on this page); global Organization/WebSite." },
        { label: "Sitemap", value: "Included in chunk 0." },
        { label: "Canonical", value: `${site.domain}/sitemap` },
        { label: "Global chrome", value: GLOBAL_CHROME },
      ],
    },
  ];
}

type TemplateSpec = {
  route: string;
  name: string;
  rawTitle: string;
  rawDescription: string;
  h1: string;
  canonical: string;
  robots: string;
  indexable: boolean;
  ogType: string;
  schema: string;
  keywords: string[];
  description: string;
  sections: AuditSection[];
  internalLinks: AuditLink[];
  externalLinks?: AuditLink[];
  technical: AuditFact[];
  notes?: string;
};

function buildTemplatePage(spec: TemplateSpec, site: SiteConfig): PageAudit {
  return {
    id: `template-${spec.route.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "")}`,
    group: "Templates",
    pageType: "Route template",
    route: spec.route,
    name: spec.name,
    metaTitle: spec.rawTitle,
    metaDescription: spec.rawDescription,
    h1: spec.h1,
    canonical: spec.canonical,
    robots: spec.robots,
    indexable: spec.indexable,
    inSitemap: spec.indexable,
    ogType: spec.ogType,
    schema: spec.schema,
    keywords: uniqueKeywords(spec.keywords),
    description: spec.description,
    sections: spec.sections,
    internalLinks: spec.internalLinks,
    externalLinks: spec.externalLinks ?? [whatsappLink(site)],
    technical: spec.technical,
    notes: spec.notes,
  };
}

function templateSpecs(site: SiteConfig): TemplateSpec[] {
  return [
    {
      route: "/",
      name: "Home page template",
      rawTitle: "Gas Turbine & Industrial Spare Parts Sourcing | TurboIron",
      rawDescription:
        "Find gas turbine and industrial spare parts by OEM part number, manufacturer or equipment reference. Send your requirement to TurboIron for a quotation.",
      h1: "Industrial spare parts, sourced around your exact requirement",
      canonical: `${site.domain}/`,
      robots: "index, follow",
      indexable: true,
      ogType: "website",
      schema: "WebPage, HowTo; global Organization, WebSite",
      keywords: ["home page template", "gas turbine spare parts", "industrial spare parts", "part number search", "HowTo schema"],
      description: "Metadata contract for the static home page. Values repeat in the Static pages group with the rendered page audit.",
      sections: [{ name: "Template scope", detail: "Static single-instance page; no dynamic route parameters." }],
      internalLinks: [{ href: "/", label: "Self canonical" }],
      technical: [{ label: "Metadata helper", value: "createPageMetadata() clips title to 48 chars before the | TurboIron suffix and description to 160 chars." }],
    },
    {
      route: "/parts",
      name: "Parts catalogue template",
      rawTitle: "Gas Turbine & Industrial Spare Parts | TurboIron",
      rawDescription:
        "Search industrial spare parts by OEM part number, manufacturer, NSN, CAGE code or equipment platform and request a quotation.",
      h1: "Parts catalogue",
      canonical: `${site.domain}/parts (query params excluded)`,
      robots: "index, follow; noindex whenever any query parameter is present",
      indexable: true,
      ogType: "website",
      schema: "WebPage, CollectionPage; global Organization, WebSite",
      keywords: ["parts catalogue template", "search spare parts", "filtered URLs noindex", "canonical /parts"],
      description: "Dynamic search/filter listing template. The canonical clean URL is indexable; any query string variant becomes noindex, follow.",
      sections: [
        { name: "Listing region", detail: "CatalogListing: intro, toolbar, ProductFilterSidebar, PartGrid and Pagination." },
        { name: "FAQ region", detail: "PageFaqs with default FAQ group." },
      ],
      internalLinks: [
        { href: "/parts", label: "Canonical clean URL" },
        { href: "/parts?q={query}", label: "Filtered variant (noindex)" },
      ],
      technical: [
        { label: "Indexation rule", value: "Object.values(searchParams).some(v => v !== undefined) → noindex: true." },
        { label: "Canonical", value: "createPageMetadata() strips query/hash and normalizes to /parts." },
      ],
    },
    {
      route: "/parts/[slug]",
      name: "Part detail template",
      rawTitle: "{partNumber} {brandName} Spare Part (clipped to 48 chars)",
      rawDescription: "{part.title}. Request a quotation for {partNumber} by {brandName} from TurboIron. (clipped to 160 chars)",
      h1: "{part.title || partNumber}",
      canonical: `${site.domain}/parts/{part.slug}`,
      robots: "index, follow when seoIndexable; otherwise noindex, follow",
      indexable: true,
      ogType: "website",
      schema: "Product; BreadcrumbList; global Organization, WebSite",
      keywords: ["part detail template", "manufacturer", "NSN", "CAGE", "Product schema"],
      description: "One page per catalogue part, rendered with Product JSON-LD and part-specific metadata. Indexable records follow the shared quality gate; individual product records are managed in the catalogue.",
      sections: [
        { name: "Dynamic params", detail: "Resolves part by slug via getPartBySlug(); calls notFound() when missing." },
        { name: "Related parts", detail: "getRelatedParts(part, 4) renders up to four related part cards." },
        { name: "FAQs", detail: "FAQ group 'part' interpolated with partNumber, brandName and categoryName." },
      ],
      internalLinks: [
        { href: "/parts/{slug}", label: "Self canonical" },
        { href: "/brands/{brandSlug}", label: "Manufacturer link" },
        { href: "/categories/{categorySlug}", label: "Category link" },
      ],
      technical: [
        { label: "Indexability gate", value: "noindex = !part.seoIndexable; noindex pages use follow: true." },
        { label: "Rendering", value: "export const dynamic = \"force-dynamic\"." },
        { label: "Product JSON-LD", value: "name, sku, mpn, description, category, Brand, url, mainEntityOfPage, additionalProperty from specs." },
      ],
      notes: "When a part is not found, generateMetadata returns title 'Part not found | TurboIron' with noindex, nofollow, nocache, nosnippet.",
    },
    {
      route: "/brands",
      name: "Brands index template",
      rawTitle: "OEM Brands and Industrial Spare Parts Manufacturers | TurboIron",
      rawDescription:
        "Browse TurboIron manufacturer references by equipment group. Find related gas turbine and industrial component references and request a quotation.",
      h1: "Find parts by manufacturer",
      canonical: `${site.domain}/brands`,
      robots: "index, follow",
      indexable: true,
      ogType: "website",
      schema: "CollectionPage; BreadcrumbList; global Organization, WebSite",
      keywords: ["brands index template", "OEM brands", "manufacturer directory"],
      description: "Directory template for all manufacturers, grouped by equipment group with client-side search.",
      sections: [{ name: "Directory region", detail: "Hero with stat boxes, BrandDirectory search and grouped brand rows, then FAQs." }],
      internalLinks: [{ href: "/brands", label: "Self canonical" }, { href: "/brands/{slug}", label: "Brand row links" }],
      technical: [{ label: "Indexation", value: "Always indexable; low-volume brand children are handled on their own template." }],
    },
    {
      route: "/brands/[slug]",
      name: "Brand landing template",
      rawTitle: "{brand.name} Industrial Spare Parts (clipped to 48 chars)",
      rawDescription:
        "Explore {brand.name} component references for gas turbine and industrial equipment. Request a quotation with the full part number and application details.",
      h1: "{brand.name}",
      canonical: `${site.domain}/brands/{brand.slug}`,
      robots: "noindex when filtered or brand.count < 3; otherwise index, follow",
      indexable: true,
      ogType: "website",
      schema: "CollectionPage, Brand; BreadcrumbList; global Organization, WebSite",
      keywords: ["brand landing template", "manufacturer parts", "OEM references", "CollectionPage", "Brand schema"],
      description: "Entity landing template used by 37 brand pages. Renders QuickAnswerBox, CatalogListing and the brand FAQ group.",
      sections: [
        { name: "Entity context", detail: "Breadcrumb, CollectionPage + Brand JSON-LD and QuickAnswerBox." },
        { name: "Catalogue", detail: "CatalogListing with brand-filtered part results and shared filters." },
        { name: "FAQs", detail: "FAQ group 'brand' interpolated with brandName and partCount." },
      ],
      internalLinks: [
        { href: "/brands/{slug}", label: "Self canonical" },
        { href: "/brands", label: "Breadcrumb parent" },
        { href: "/parts/{slug}", label: "Part result links" },
      ],
      technical: [
        { label: "Indexability rule", value: "noindex: filtered || brand.count < 3; filtered = any searchParam defined." },
        { label: "Sitemap", value: "Brands with count >= 3 are included in chunk 0." },
      ],
    },
    {
      route: "/categories",
      name: "Categories index template",
      rawTitle: "Industrial Spare Parts Categories | TurboIron",
      rawDescription:
        "Explore gas turbine and industrial component categories, from turbine assemblies and controls to valves, pumps and instrumentation.",
      h1: "Parts categories",
      canonical: `${site.domain}/categories`,
      robots: "index, follow",
      indexable: true,
      ogType: "website",
      schema: "CollectionPage; BreadcrumbList; global Organization, WebSite",
      keywords: ["categories index template", "component categories", "industrial spare parts categories"],
      description: "Directory template for all 31 component categories.",
      sections: [{ name: "Directory region", detail: "Hero with stats, polished category cards and FAQs." }],
      internalLinks: [{ href: "/categories", label: "Self canonical" }, { href: "/categories/{slug}", label: "Category card links" }],
      technical: [{ label: "Indexation", value: "Always indexable." }],
    },
    {
      route: "/categories/[slug]",
      name: "Category landing template",
      rawTitle: "{category.name} Industrial Spare Parts (clipped to 48 chars)",
      rawDescription: "{category.description} Browse related component references and request a quote for your equipment requirement. (clipped to 160 chars)",
      h1: "{category.name}",
      canonical: `${site.domain}/categories/{category.slug}`,
      robots: "noindex when filtered; otherwise index, follow",
      indexable: true,
      ogType: "website",
      schema: "CollectionPage; BreadcrumbList; global Organization, WebSite",
      keywords: ["category landing template", "component category", "category parts"],
      description: "Entity landing template used by all 31 category pages.",
      sections: [
        { name: "Entity context", detail: "Breadcrumb, CollectionPage JSON-LD and QuickAnswerBox." },
        { name: "Catalogue", detail: "Category-filtered catalog listing with pagination." },
        { name: "FAQs", detail: "FAQ group 'category' interpolated with categoryName and partCount." },
      ],
      internalLinks: [{ href: "/categories/{slug}", label: "Self canonical" }, { href: "/categories", label: "Breadcrumb parent" }],
      technical: [{ label: "Indexability rule", value: "noindex: filtered (any searchParam defined)." }, { label: "Sitemap", value: "All 31 category pages included in chunk 0." }],
    },
    {
      route: "/platforms",
      name: "Platforms index template",
      rawTitle: "Gas Turbine Equipment Platforms | TurboIron",
      rawDescription: "Explore turbine equipment platforms and related industrial component references.",
      h1: "Turbine platforms and systems",
      canonical: `${site.domain}/platforms`,
      robots: "index, follow",
      indexable: true,
      ogType: "website",
      schema: "CollectionPage; BreadcrumbList; global Organization, WebSite",
      keywords: ["platforms index template", "gas turbine platforms", "equipment families"],
      description: "Directory template grouping all 136 platforms by platform.group.",
      sections: [{ name: "Directory region", detail: "Intro, grouped DirectoryLinkCard grids and FAQs." }],
      internalLinks: [{ href: "/platforms", label: "Self canonical" }, { href: "/platforms/{slug}", label: "Platform card links" }],
      technical: [{ label: "Indexation", value: "Always indexable; low-reference platform children are noindex." }],
    },
    {
      route: "/platforms/[slug]",
      name: "Platform landing template",
      rawTitle: "{platform.name} Spare Parts (clipped to 48 chars)",
      rawDescription: "{platform.description} Explore associated references and request a quotation with the exact equipment details. (clipped to 160 chars)",
      h1: "{platform.name}",
      canonical: `${site.domain}/platforms/{platform.slug}`,
      robots: "noindex when filtered or platform.partCount < 3; otherwise index, follow",
      indexable: true,
      ogType: "website",
      schema: "CollectionPage; BreadcrumbList; global Organization, WebSite",
      keywords: ["platform landing template", "turbine platform parts", "equipment platform"],
      description: "Entity landing template used by 136 platform pages (32 indexable, 104 noindex).",
      sections: [
        { name: "Entity context", detail: "Breadcrumb, CollectionPage JSON-LD and QuickAnswerBox." },
        { name: "Catalogue", detail: "Platform-filtered catalog listing." },
        { name: "FAQs", detail: "FAQ group 'platform' interpolated with platformName and result.total." },
      ],
      internalLinks: [{ href: "/platforms/{slug}", label: "Self canonical" }, { href: "/platforms", label: "Breadcrumb parent" }],
      technical: [{ label: "Indexability rule", value: "noindex: filtered || platform.partCount < 3." }, { label: "Sitemap", value: "Only platforms with partCount >= 3 are included in chunk 0." }],
    },
    {
      route: "/blog",
      name: "Blog index template",
      rawTitle: "Industrial Procurement & Turbine Spare Parts Guides | TurboIron",
      rawDescription:
        "Practical reference guides for gas turbine components, part identification, industrial spare-parts RFQs and maintenance procurement.",
      h1: "Industrial procurement & technical guides",
      canonical: `${site.domain}/blog`,
      robots: "index, follow",
      indexable: true,
      ogType: "website",
      schema: "CollectionPage; BreadcrumbList; global Organization, WebSite",
      keywords: ["blog index template", "procurement guides", "turbine spare parts guides"],
      description: "Guide library index with featured guide, card grid and FAQs.",
      sections: [{ name: "Guide library", detail: "Featured split card, guide cards with reading time and FAQ section." }],
      internalLinks: [{ href: "/blog", label: "Self canonical" }, { href: "/blog/{slug}", label: "Guide links" }],
      technical: [{ label: "Indexation", value: "Always indexable." }],
    },
    {
      route: "/blog/[slug]",
      name: "Guide article template",
      rawTitle: "{guide.title} (clipped to 48 chars)",
      rawDescription: "{guide.excerpt} (clipped to 160 chars)",
      h1: "{guide.title}",
      canonical: `${site.domain}/blog/{slug}`,
      robots: "index, follow",
      indexable: true,
      ogType: "article",
      schema: "BlogPosting; optional HowTo; BreadcrumbList; global Organization, WebSite",
      keywords: ["guide article template", "turbine procurement guide", "BlogPosting", "HowTo schema", "article Open Graph"],
      description: "Article template for the six guides. Emits BlogPosting, optional HowTo when howToSteps exist, and BreadcrumbList.",
      sections: [
        { name: "Article regions", detail: "Share rail, topbar breadcrumb, article header, quick answer, TOC, optional HowTo, parsed prose, note, FAQs and sticky sidebar." },
        { name: "Sidebar", detail: "Quote card, catalogue card (/parts, /brands), three related guides, all-guides CTA and contact help card." },
      ],
      internalLinks: [
        { href: "/blog/{slug}", label: "Self canonical" },
        { href: "/blog", label: "Back to blog / all guides" },
        { href: "/parts", label: "View parts" },
        { href: "/brands", label: "Browse OEMs" },
        { href: "/contact", label: "Contact CTA" },
        { href: "/blog/{related-slug}", label: "3 related guide links" },
      ],
      externalLinks: [
        { href: "https://twitter.com/intent/tweet?url=...", label: "Share on X" },
        { href: "https://www.linkedin.com/sharing/share-offsite/?url=...", label: "Share on LinkedIn" },
        { href: "https://www.facebook.com/sharer/sharer.php?u=...", label: "Share on Facebook" },
        { href: "https://wa.me/?text=...", label: "Share on WhatsApp" },
        { href: "mailto:?subject=...&body=...", label: "Share via Email" },
      ],
      technical: [
        { label: "BlogPosting schema", value: "headline, description, url, publisher Organization, mainEntityOfPage, optional datePublished." },
        { label: "HowTo schema", value: "Emitted only when guide.howToSteps has entries." },
        { label: "Open Graph", value: "openGraphType = article." },
        { label: "External links", value: "Share links use target=_blank and rel=noopener noreferrer (email share is mailto)." },
      ],
    },
    {
      route: "/about",
      name: "About page template",
      rawTitle: "About TurboIron | Industrial Parts Sourcing | TurboIron",
      rawDescription:
        "Learn about TurboIron’s quote-led sourcing support for gas turbine and industrial spare parts, OEM references and multi-manufacturer requirements.",
      h1: "Industrial spare-parts sourcing built around your exact requirement",
      canonical: `${site.domain}/about`,
      robots: "index, follow",
      indexable: true,
      ogType: "website",
      schema: "AboutPage; BreadcrumbList; global Organization, WebSite",
      keywords: ["about template", "AboutPage schema", "industrial parts sourcing"],
      description: "Static company page template with AboutPage structured data.",
      sections: [{ name: "Page regions", detail: "Hero, quick answer, focus/quality bento, capabilities, approach timeline, advantages, contact CTA and FAQs." }],
      internalLinks: [{ href: "/about", label: "Self canonical" }],
      technical: [{ label: "Indexation", value: "Always indexable." }],
    },
    {
      route: "/services",
      name: "Services page template",
      rawTitle: "Industrial Spare Parts Sourcing Support | TurboIron",
      rawDescription:
        "Explore TurboIron sourcing support for industrial spare parts, technical references, documentation requests and delivery coordination.",
      h1: "Services for industrial spare-part enquiries",
      canonical: `${site.domain}/services`,
      robots: "index, follow",
      indexable: true,
      ogType: "website",
      schema: "WebPage; BreadcrumbList; global Organization, WebSite",
      keywords: ["services template", "WebPage schema", "sourcing support"],
      description: "Static services page template listing six sourcing support areas.",
      sections: [{ name: "Page regions", detail: "Intro, six service cards and static FAQ accordion." }],
      internalLinks: [{ href: "/services", label: "Self canonical" }],
      technical: [{ label: "Indexation", value: "Always indexable." }],
    },
    {
      route: "/faq",
      name: "FAQ page template",
      rawTitle: "Industrial Spare Parts FAQs | TurboIron | TurboIron",
      rawDescription:
        "Answers for industrial buyers about part identification, OEM references, quotations, documentation, compatibility and delivery coordination.",
      h1: "Frequently asked questions",
      canonical: `${site.domain}/faq`,
      robots: "index, follow",
      indexable: true,
      ogType: "website",
      schema: "WebPage; BreadcrumbList; global Organization, WebSite",
      keywords: ["FAQ template", "faqPage group", "WebPage schema"],
      description: "Static FAQ page template showing guidance plus 12 FAQ-page accordion answers.",
      sections: [{ name: "Page regions", detail: "Intro, two-column guidance + accordion." }],
      internalLinks: [{ href: "/faq", label: "Self canonical" }],
      technical: [{ label: "Structured data", value: "WebPage only; no FAQPage JSON-LD is emitted." }],
    },
    {
      route: "/contact",
      name: "Contact page template",
      rawTitle: "Contact TurboIron | TurboIron",
      rawDescription:
        "Contact TurboIron sales about gas turbine and industrial spare parts, part references and sourcing requirements.",
      h1: "Let’s discuss your sourcing requirement",
      canonical: `${site.domain}/contact`,
      robots: "index, follow",
      indexable: true,
      ogType: "website",
      schema: "ContactPage; BreadcrumbList; global Organization, WebSite",
      keywords: ["contact template", "ContactPage schema", "enquiry form"],
      description: "Static contact template with ContactPage structured data, direct channels, form and FAQs.",
      sections: [{ name: "Page regions", detail: "Hero, channel cards, form + sidebar, contact FAQs." }],
      internalLinks: [{ href: "/contact", label: "Self canonical" }],
      externalLinks: [{ href: `mailto:${site.contact.salesEmail}`, label: "Sales email" }, { href: site.contact.whatsappUrl, label: "WhatsApp" }],
      technical: [{ label: "Form endpoint", value: "POST /api/contact with Turnstile, honeypot, time token and 5/10min rate limit." }],
    },
    {
      route: "/directory",
      name: "Directory page template",
      rawTitle: "Industrial Parts Directory | TurboIron | TurboIron",
      rawDescription: "Explore industrial spare parts by component category, manufacturer and gas turbine equipment platform.",
      h1: "Find parts by category, manufacturer or platform",
      canonical: `${site.domain}/directory`,
      robots: "index, follow",
      indexable: true,
      ogType: "website",
      schema: "CollectionPage; BreadcrumbList; global Organization, WebSite",
      keywords: ["directory template", "CollectionPage schema", "parts directory"],
      description: "Static overview directory linking to categories, manufacturers and platforms.",
      sections: [{ name: "Page regions", detail: "Intro, three overview cards and FAQs." }],
      internalLinks: [{ href: "/directory", label: "Self canonical" }],
      technical: [{ label: "Indexation", value: "Always indexable." }],
    },
    {
      route: "/sitemap",
      name: "HTML sitemap template",
      rawTitle: "HTML Sitemap | TurboIron | TurboIron",
      rawDescription:
        "Complete HTML sitemap of TurboIron pages, component categories, OEM manufacturers, turbine platforms, and technical procurement guides.",
      h1: "HTML Sitemap",
      canonical: `${site.domain}/sitemap`,
      robots: "index, follow",
      indexable: true,
      ogType: "website",
      schema: "BreadcrumbList; global Organization, WebSite",
      keywords: ["HTML sitemap template", "site index", "BreadcrumbList"],
      description: "Static HTML sitemap with five link sections.",
      sections: [{ name: "Page regions", detail: "Hero with stats + five link cards." }],
      internalLinks: [{ href: "/sitemap", label: "Self canonical" }, { href: "/sitemap-index.xml", label: "XML sitemap index" }],
      technical: [{ label: "Structured data", value: "BreadcrumbList only; no CollectionPage." }],
    },
    {
      route: "/products",
      name: "Legacy catalogue redirect template",
      rawTitle: "No page metadata (legacy redirect)",
      rawDescription: "Not applicable; redirects to /parts.",
      h1: "— (redirect)",
      canonical: `${site.domain}/parts`,
      robots: "Redirect; no destination indexing controls here",
      indexable: false,
      ogType: "—",
      schema: "—",
      keywords: ["legacy redirect", "/products to /parts"],
      description: "Compatibility route preserving old catalogue URLs with a permanent redirect to /parts.",
      sections: [{ name: "Redirect behaviour", detail: "Next.js redirect('/parts') is invoked by the route component." }],
      internalLinks: [{ href: "/parts", label: "Redirect destination" }],
      technical: [{ label: "Sitemap", value: "Not included." }, { label: "Robots", value: "Not blocked; crawlers follow redirect to canonical /parts." }],
    },
    {
      route: "/products/[slug]",
      name: "Legacy product detail redirect template",
      rawTitle: "No page metadata (legacy redirect)",
      rawDescription: "Not applicable; redirects to /parts/{slug}.",
      h1: "— (redirect)",
      canonical: `${site.domain}/parts/{slug}`,
      robots: "Redirect; no destination indexing controls here",
      indexable: false,
      ogType: "—",
      schema: "—",
      keywords: ["legacy product redirect", "/products/[slug] to /parts/[slug]"],
      description: "Compatibility route redirecting legacy product detail URLs to the canonical part URL.",
      sections: [{ name: "Redirect behaviour", detail: "redirect(`/parts/${encodeURIComponent(slug)}`) preserves the slug." }],
      internalLinks: [{ href: "/parts/{slug}", label: "Redirect destination" }],
      technical: [{ label: "Sitemap", value: "Not included." }, { label: "Robots", value: "Not blocked; redirects are followed to canonical part URLs." }],
    },
  ];
}

function buildBrandAudit(brand: Brand, site: SiteConfig, categories: Category[], faqCount: number): PageAudit {
  const indexable = brand.count >= 3;
  const categoryBySlug = new Map(categories.map((category) => [category.name, category.slug]));
  const categoryLinks: AuditLink[] = brand.categories
    .map((name) => ({ name, slug: categoryBySlug.get(name) }))
    .filter((entry): entry is { name: string; slug: string } => Boolean(entry.slug))
    .slice(0, 6)
    .map((entry) => ({ href: `/categories/${entry.slug}`, label: entry.name, note: "Category filter/related category" }));

  return {
    id: `brand-${brand.slug}`,
    group: "Brands",
    pageType: "Brand landing",
    route: `/brands/${brand.slug}`,
    name: `${brand.name} — manufacturer page`,
    metaTitle: titleWithBrand(`${brand.name} Industrial Spare Parts`),
    metaDescription: safeMetaDescription(
      `Explore ${brand.name} component references for gas turbine and industrial equipment. Request a quotation with the full part number and application details.`,
    ),
    h1: brand.name,
    canonical: `${site.domain}/brands/${brand.slug}`,
    robots: indexable ? "index, follow (filtered query params → noindex, follow)" : `noindex, follow (brand.count ${brand.count} < 3)`,
    indexable,
    inSitemap: indexable,
    ogType: "website",
    schema: "CollectionPage, Brand; BreadcrumbList; global Organization, WebSite",
    keywords: uniqueKeywords([
      brand.name,
      ...brand.aliases,
      brand.group,
      ...brand.categories,
      `${brand.name} parts`,
      "OEM parts",
      "spare parts",
      "quote request",
    ]),
    description:
      brand.description ||
      `Browse ${brand.name} component references by part number and equipment context, then request a quotation.`,
    sections: [
      { name: "Breadcrumb & structured data", detail: `Home › Brands › ${brand.name}; CollectionPage + Brand JSON-LD.` },
      { name: "Quick answer box", detail: "Explains how buyers review component references and request a quote." },
      { name: "Catalogue heading & intro", detail: "Eyebrow 'brand catalogue', H1 brand name, description and Request custom BOM quote CTA to /contact." },
      { name: "Filter sidebar", detail: "Client filters for search, categories and manufacturers; reset returns to /parts." },
      { name: "Part results & pagination", detail: `Brand-filtered catalogue results (${brand.count.toLocaleString("en-US")} total references in the catalogue index).` },
      { name: `Brand FAQ accordion (${faqCount} answers)`, detail: "FAQ group 'brand' with brandName and partCount interpolated." },
    ],
    internalLinks: [
      { href: "/", label: "Home (breadcrumb)" },
      { href: "/brands", label: "Brands (breadcrumb)" },
      { href: `/brands/${brand.slug}`, label: "Self canonical" },
      { href: `/parts?brand=${brand.slug}`, label: `Parts filtered by ${brand.name}` },
      { href: "/contact", label: "Request custom BOM quote" },
      ...(categoryLinks.length ? categoryLinks : [{ href: "/categories", label: "Browse categories" }]),
    ],
    externalLinks: [whatsappLink(site)],
    technical: [
      { label: "Rendering", value: "Static route segment; data resolved from catalog helpers." },
      { label: "Metadata source", value: "generateMetadata() via createPageMetadata()." },
      { label: "Indexability rule", value: `noindex: filtered || brand.count < 3. Current count: ${brand.count.toLocaleString("en-US")}.` },
      { label: "Sitemap", value: indexable ? "Included in chunk 0 (/sitemaps/0.xml)." : "Excluded from XML sitemap (count < 3)." },
      { label: "Structured data", value: "CollectionPage, Brand, BreadcrumbList, global Organization & WebSite." },
      { label: "Canonical", value: `${site.domain}/brands/${brand.slug}` },
      { label: "Group / categories", value: `${brand.group} · ${brand.categories.join(", ")}` },
      { label: "Aliases", value: brand.aliases.length ? brand.aliases.join(", ") : "None recorded" },
      { label: "Global chrome", value: GLOBAL_CHROME },
    ],
    notes: indexable ? undefined : `Noindex because this brand has fewer than 3 parts (${brand.count}).`,
  };
}

function buildCategoryAudit(category: Category, site: SiteConfig, faqCount: number): PageAudit {
  return {
    id: `category-${category.slug}`,
    group: "Categories",
    pageType: "Category landing",
    route: `/categories/${category.slug}`,
    name: `${category.name} — category page`,
    metaTitle: titleWithBrand(`${category.name} Industrial Spare Parts`),
    metaDescription: safeMetaDescription(
      `${category.description} Browse related component references and request a quote for your equipment requirement.`,
    ),
    h1: category.name,
    canonical: `${site.domain}/categories/${category.slug}`,
    robots: "index, follow (filtered query params → noindex, follow)",
    indexable: true,
    inSitemap: true,
    ogType: "website",
    schema: "CollectionPage; BreadcrumbList; global Organization, WebSite",
    keywords: uniqueKeywords([
      category.name,
      category.description,
      category.isPrimary ? "primary component category" : "component category",
      `${category.name} parts`,
      "industrial spare parts",
      "component references",
      "request quote",
    ]),
    description: category.description,
    sections: [
      { name: "Breadcrumb & structured data", detail: `Home › Categories › ${category.name}; CollectionPage JSON-LD.` },
      { name: "Quick answer box", detail: "Buyer guidance on reviewing references and requesting a quote." },
      { name: "Catalogue heading & intro", detail: "Eyebrow 'category catalogue', H1 category name, description and Request custom BOM quote CTA." },
      { name: "Filter sidebar", detail: "Client search/category/brand filters shared across entity landing pages." },
      { name: "Part results & pagination", detail: `Category-filtered catalogue results (${category.count.toLocaleString("en-US")} references in category).` },
      { name: `Category FAQ accordion (${faqCount} answers)`, detail: "FAQ group 'category' with categoryName and partCount interpolated." },
    ],
    internalLinks: [
      { href: "/", label: "Home (breadcrumb)" },
      { href: "/categories", label: "Categories (breadcrumb)" },
      { href: `/categories/${category.slug}`, label: "Self canonical" },
      { href: `/parts?category=${category.slug}`, label: `Parts filtered by ${category.name}` },
      { href: "/contact", label: "Request custom BOM quote" },
      { href: "/brands", label: "Browse brands", note: "Filter sidebar" },
    ],
    externalLinks: [whatsappLink(site)],
    technical: [
      { label: "Rendering", value: "Static route segment; data resolved from catalog helpers." },
      { label: "Metadata source", value: "generateMetadata() via createPageMetadata()." },
      { label: "Indexability rule", value: "noindex: filtered (any query parameter present)." },
      { label: "Sitemap", value: "Included in chunk 0 (/sitemaps/0.xml)." },
      { label: "Structured data", value: "CollectionPage, BreadcrumbList, global Organization & WebSite." },
      { label: "Canonical", value: `${site.domain}/categories/${category.slug}` },
      { label: "Primary category", value: category.isPrimary ? "Yes — featured on the home page" : "No — directory/filter category only" },
      { label: "Catalogue count", value: `${category.count.toLocaleString("en-US")} records` },
      { label: "Global chrome", value: GLOBAL_CHROME },
    ],
  };
}

function buildPlatformAudit(platform: Platform, site: SiteConfig, faqCount: number): PageAudit {
  const indexable = platform.partCount >= 3;
  return {
    id: `platform-${platform.slug}`,
    group: "Platforms",
    pageType: "Platform landing",
    route: `/platforms/${platform.slug}`,
    name: `${platform.name} — platform page`,
    metaTitle: titleWithBrand(`${platform.name} Spare Parts`),
    metaDescription: safeMetaDescription(
      `${platform.description} Explore associated references and request a quotation with the exact equipment details.`,
    ),
    h1: platform.name,
    canonical: `${site.domain}/platforms/${platform.slug}`,
    robots: indexable ? "index, follow (filtered query params → noindex, follow)" : `noindex, follow (platform.partCount ${platform.partCount} < 3)`,
    indexable,
    inSitemap: indexable,
    ogType: "website",
    schema: "CollectionPage; BreadcrumbList; global Organization, WebSite",
    keywords: uniqueKeywords([
      platform.name,
      platform.group,
      platform.slug.replace(/-/g, " "),
      `${platform.name} parts`,
      "equipment platform",
      "gas turbine parts",
      "component references",
      "request quotation",
    ]),
    description: platform.description,
    sections: [
      { name: "Breadcrumb & structured data", detail: `Home › Platforms › ${platform.name}; CollectionPage JSON-LD.` },
      { name: "Quick answer box", detail: "Buyer guidance on reviewing platform references and requesting a quote." },
      { name: "Catalogue heading & intro", detail: "Eyebrow 'platform catalogue', H1 platform name, description and Request custom BOM quote CTA." },
      { name: "Filter sidebar", detail: "Client search/category/brand filters shared across entity landing pages." },
      { name: "Part results & pagination", detail: `Platform-filtered catalogue results (${platform.partCount.toLocaleString("en-US")} matching references).` },
      { name: `Platform FAQ accordion (${faqCount} answers)`, detail: "FAQ group 'platform' with platformName and result total interpolated." },
    ],
    internalLinks: [
      { href: "/", label: "Home (breadcrumb)" },
      { href: "/platforms", label: "Platforms (breadcrumb)" },
      { href: `/platforms/${platform.slug}`, label: "Self canonical" },
      { href: `/parts?platform=${platform.slug}`, label: `Parts filtered by ${platform.name}` },
      { href: "/contact", label: "Request custom BOM quote" },
      { href: "/brands", label: "Browse brands", note: "Filter sidebar" },
    ],
    externalLinks: [whatsappLink(site)],
    technical: [
      { label: "Rendering", value: "Static route segment; data resolved from catalog helpers." },
      { label: "Metadata source", value: "generateMetadata() via createPageMetadata()." },
      { label: "Indexability rule", value: `noindex: filtered || platform.partCount < 3. Current count: ${platform.partCount}.` },
      { label: "Sitemap", value: indexable ? "Included in chunk 0 (/sitemaps/0.xml)." : "Excluded from XML sitemap (partCount < 3)." },
      { label: "Structured data", value: "CollectionPage, BreadcrumbList, global Organization & WebSite." },
      { label: "Canonical", value: `${site.domain}/platforms/${platform.slug}` },
      { label: "Platform group", value: platform.group || "Other equipment" },
      { label: "Matching references", value: `${platform.partCount.toLocaleString("en-US")}` },
      { label: "Global chrome", value: GLOBAL_CHROME },
    ],
    notes: indexable ? undefined : `Noindex because this platform has fewer than 3 matching references (${platform.partCount}).`,
  };
}

function buildGuideAudit(guide: Guide, allGuides: Guide[], site: SiteConfig, faqCount: number): PageAudit {
  const headings = guide.content
    .replace(/\r/g, "")
    .split(/\r?\n/)
    .filter((line) => /^##\s+/.test(line))
    .map((line) => line.replace(/^##\s+/, "").trim());
  const words = guide.content.trim().split(/\s+/).filter(Boolean).length;
  const readingTime = Math.max(2, Math.ceil(words / 210));
  const hasDate = Boolean(guide.publishedAt && !Number.isNaN(Date.parse(guide.publishedAt)));
  const hasHowTo = Boolean(guide.howToSteps?.length);
  const encodedUrl = encodeURIComponent(`${site.domain}/blog/${guide.slug}`);
  const encodedTitle = encodeURIComponent(guide.title);
  const related = allGuides
    .filter((item) => item.slug !== guide.slug)
    .slice(0, 3)
    .map((item) => ({ href: `/blog/${item.slug}`, label: item.title, note: "Related article" }));

  return {
    id: `guide-${guide.slug}`,
    group: "Guides",
    pageType: "Guide article",
    route: `/blog/${guide.slug}`,
    name: `${guide.title} — guide`,
    metaTitle: titleWithBrand(guide.title),
    metaDescription: safeMetaDescription(guide.excerpt),
    h1: guide.title,
    canonical: `${site.domain}/blog/${guide.slug}`,
    robots: "index, follow",
    indexable: true,
    inSitemap: true,
    ogType: "article",
    schema: hasHowTo ? "BlogPosting, HowTo; BreadcrumbList; global Organization, WebSite" : "BlogPosting; BreadcrumbList; global Organization, WebSite",
    keywords: uniqueKeywords([
      guide.title,
      guide.category,
      ...headings,
      ...guide.slug.split("-"),
      "turbine spare parts",
      "procurement guide",
      "RFQ",
    ]).slice(0, 18),
    description: guide.excerpt,
    sections: [
      { name: "Share rail", detail: "Sticky share buttons for X, LinkedIn, Facebook, WhatsApp and email." },
      { name: "Top bar", detail: "Back-to-blog link and Home › Blog › guide breadcrumb with BreadcrumbList JSON-LD." },
      { name: "Article header", detail: `Category pill, H1, author (TurboIron Technical Team) and ${hasDate ? "published date + " : ""}${readingTime} min read.` },
      { name: "Quick answer", detail: "At-a-glance summary box plus excerpt." },
      { name: "Table of contents", detail: `${headings.length} in-page section anchors plus FAQ link.` },
      ...(hasHowTo ? [{ name: "How-to steps", detail: `${guide.howToSteps?.length ?? 0} ordered steps; emits HowTo JSON-LD.` }] : []),
      { name: "Article prose", detail: `${words} words parsed into H2/H3 headings, paragraphs and lists from data/guides.json.` },
      { name: "Reference note", detail: "Disclaimer that the guide is procurement reference material, not OEM documentation." },
      { name: `Guide FAQ accordion (${faqCount} answers)`, detail: "FAQ group 'guide' with guideTitle interpolated." },
      { name: "Sticky sidebar", detail: "Request-a-quote card + contact form link, catalogue card (/parts, /brands), related articles, all-guides CTA and help card." },
    ],
    internalLinks: [
      { href: "/", label: "Home (breadcrumb)" },
      { href: "/blog", label: "Back to Blog / All Guides" },
      { href: "/contact", label: "Open full contact form / Need help choosing?" },
      { href: "/parts", label: "View Parts" },
      { href: "/brands", label: "Browse OEMs" },
      ...headings.map((heading) => ({ href: "#", label: heading, note: "In-page TOC anchor" })),
      ...related,
    ],
    externalLinks: [
      { href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`, label: "Share on X" },
      { href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`, label: "Share on LinkedIn" },
      { href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`, label: "Share on Facebook" },
      { href: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`, label: "Share on WhatsApp" },
      { href: `mailto:?subject=${encodedTitle}&body=${encodedUrl}`, label: "Share via Email" },
      whatsappLink(site),
    ],
    technical: [
      { label: "Rendering", value: "Static route segment; guide content parsed from data/guides.json." },
      { label: "Metadata source", value: "generateMetadata() via createPageMetadata() with openGraphType: article." },
      { label: "Open Graph", value: "og:type=article; shared og-default image; summary_large_image card." },
      { label: "Structured data", value: `BlogPosting${hasHowTo ? " + HowTo" : ""} + BreadcrumbList; global Organization & WebSite.` },
      { label: "Publication date", value: hasDate ? `datePublished=${guide.publishedAt}` : "Not published — datePublished omitted (no invented dates)." },
      { label: "Sitemap", value: hasDate ? `Included in chunk 0 with lastmod=${new Date(guide.publishedAt as string).toISOString()}.` : "Included in chunk 0 without lastmod." },
      { label: "Content metrics", value: `${words} words · ${readingTime} min read · ${headings.length} H2 sections.` },
      { label: "FAQs", value: `${faqCount} questions from FAQ group 'guide'.` },
      { label: "Canonical", value: `${site.domain}/blog/${guide.slug}` },
      { label: "Global chrome", value: GLOBAL_CHROME },
    ],
    notes: hasDate ? undefined : "publishedAt is null for this guide, so no datePublished or sitemap lastmod is generated.",
  };
}

function buildTechnicalPages(site: SiteConfig, faqGroups: Record<string, FAQ[]>): PageAudit[] {
  const noindexRobots = "noindex, nofollow, nocache, nosnippet";
  const endpoint = (spec: {
    id: string;
    route: string;
    name: string;
    pageType: string;
    description: string;
    sections: AuditSection[];
    internalLinks?: AuditLink[];
    externalLinks?: AuditLink[];
    technical: AuditFact[];
    robots?: string;
    schema?: string;
    keywords?: string[];
    indexable?: boolean;
    inSitemap?: boolean;
    notes?: string;
  }): PageAudit => ({
    id: spec.id,
    group: "Technical",
    pageType: spec.pageType,
    route: spec.route,
    name: spec.name,
    metaTitle: "Not applicable — non-HTML or internal route",
    metaDescription: spec.description,
    h1: "Not applicable",
    canonical: `${site.domain}${spec.route}`,
    robots: spec.robots ?? "Crawler policy controlled by robots.txt / HTTP headers",
    indexable: spec.indexable ?? false,
    inSitemap: spec.inSitemap ?? false,
    ogType: "—",
    schema: spec.schema ?? "—",
    keywords: uniqueKeywords(spec.keywords ?? []),
    description: spec.description,
    sections: spec.sections,
    internalLinks: spec.internalLinks ?? [],
    externalLinks: spec.externalLinks ?? [],
    technical: spec.technical,
    notes: spec.notes,
  });

  return [
    endpoint({
      id: "tech-seo-details",
      route: "/seo-details",
      name: "Internal SEO details dashboard",
      pageType: "Internal dashboard",
      description: "Password-protected page-wise SEO, metadata, linking and technical audit dashboard for the TurboIron team.",
      robots: noindexRobots,
      schema: "Not emitted for this internal route beyond global chrome",
      keywords: ["internal SEO audit", "page-wise metadata", "linking audit"],
      sections: [
        { name: "Dashboard header", detail: "Internal badge, generated timestamp, endpoint links and overview statistics." },
        { name: "Page explorer", detail: "Filterable, collapsible page-wise audit with CSV export across static pages, templates, entities, guides and parts." },
        { name: "Technical reference panels", detail: "Sitemap chunking, crawler policy, metadata rules, schema coverage, LLM discovery and access setup." },
      ],
      internalLinks: [
        { href: "/sitemap-index.xml", label: "XML sitemap index" },
        { href: "/robots.txt", label: "robots.txt" },
        { href: "/llms.txt", label: "llms.txt" },
        { href: "/sitemap", label: "HTML sitemap" },
      ],
      technical: [
        { label: "Access control", value: "Basic Auth enforced in src/proxy.ts for /seo-details and nested paths; credentials via SEO_USER and SEO_PASSWORD." },
        { label: "Robots headers", value: "Page metadata sets noindex, nofollow, nocache, nosnippet; proxy adds X-Robots-Tag: noindex, nofollow." },
        { label: "robots.txt", value: "/seo-details and /seo-details/ are disallowed for all agents including named AI crawlers." },
        { label: "Rendering", value: "export const dynamic = \"force-dynamic\"; data loaded server-side and hydrated into a client explorer." },
        { label: "Sitemap", value: "Never included in sitemap chunks or llms.txt." },
        { label: "Auth configured", value: process.env.SEO_USER && process.env.SEO_PASSWORD ? "Yes" : "No — set SEO_USER and SEO_PASSWORD." },
      ],
      notes: "robots.txt is guidance only; Basic Auth is the actual access control.",
    }),
    endpoint({
      id: "tech-robots",
      route: "/robots.txt",
      name: "robots.txt",
      pageType: "Metadata route",
      description: "Crawler guidance with allow/disallow rules, named AI crawler groups and the XML sitemap index reference.",
      internalLinks: [{ href: "/sitemap-index.xml", label: "Sitemap declaration" }],
      technical: [
        { label: "Source", value: "src/app/robots.ts (Next.js MetadataRoute.Robots), revalidate = 3600." },
        { label: "Default group", value: "User-agent * — Allow /; Disallow /api/, /seo-details, /seo-details/." },
        { label: "Named AI crawlers", value: AI_CRAWLERS.join(", ") },
        { label: "AI crawler policy", value: "Same allow / and disallow list as the default group." },
        { label: "Sitemap", value: `${site.domain}/sitemap-index.xml` },
        { label: "Host", value: site.domain },
      ],
      sections: [
        { name: "Rules", detail: "Allow all public routes except /api/, /seo-details and /seo-details/." },
        { name: "Discovery", detail: "Points crawlers at /sitemap-index.xml." },
      ],
    }),
    endpoint({
      id: "tech-sitemap-index",
      route: "/sitemap-index.xml",
      name: "XML sitemap index",
      pageType: "Route handler",
      description: "Sitemap index listing the static/entity chunk and all product sitemap chunks.",
      internalLinks: [{ href: "/sitemaps/0.xml", label: "Static & entity chunk" }, { href: "/sitemaps/1.xml", label: "Part chunk 1" }],
      technical: [
        { label: "Source", value: "src/app/sitemap-index.xml/route.ts → indexXml() in src/lib/sitemap.ts." },
        { label: "Caching", value: "revalidate = 3600; Cache-Control public, s-maxage=3600, stale-while-revalidate=86400." },
        { label: "Content-Type", value: "application/xml; charset=utf-8 with X-Content-Type-Options: nosniff." },
        { label: "Chunk strategy", value: `Chunk 0 = pages/entities; chunks 1..N = up to ${SITEMAP_CHUNK.toLocaleString("en-US")} indexable part URLs each.` },
      ],
      sections: [{ name: "Sitemap index", detail: "References /sitemaps/0.xml and each product chunk /sitemaps/[id].xml." }],
    }),
    endpoint({
      id: "tech-sitemaps",
      route: "/sitemaps/[id].xml",
      name: "XML sitemap chunks",
      pageType: "Route handler",
      description: "Per-chunk XML urlset containing static pages, indexable entities, guides and indexable parts.",
      internalLinks: [{ href: "/sitemap-index.xml", label: "Sitemap index" }],
      technical: [
        { label: "Source", value: "src/app/sitemaps/[id]/route.ts → routesForChunk(id) in src/lib/sitemap.ts." },
        { label: "Rendering", value: "force-dynamic." },
        { label: "Validation", value: "Accepts numeric id with optional .xml; returns 404 for non-numeric or unknown chunk ids." },
        { label: "Chunk 0 inclusion rules", value: "Static navigation/footer URLs; brands with count >= 3; all categories; platforms with partCount >= 3; all guides (lastmod only when publishedAt is valid)." },
        { label: "Product chunks", value: "All parts where seoIndexable === true, sliced in chunks of 20,000 URLs." },
        { label: "Caching", value: "Cache-Control public, s-maxage=3600, stale-while-revalidate=86400." },
      ],
      sections: [{ name: "XML output", detail: "renderUrlset() escapes loc and optional lastmod into the sitemaps.org 0.9 schema." }],
    }),
    endpoint({
      id: "tech-llms",
      route: "/llms.txt",
      name: "LLM discovery file",
      pageType: "Route handler",
      description: "Human- and machine-readable overview of key routes, categories, indexable brands/platforms, guides, FAQs and contact details.",
      internalLinks: [
        { href: "/", label: "Home" },
        { href: "/parts", label: "Parts catalogue" },
        { href: "/categories", label: "Categories" },
        { href: "/brands", label: "Brands" },
        { href: "/platforms", label: "Platforms" },
        { href: "/blog", label: "Guides" },
        { href: "/about", label: "About" },
        { href: "/faq", label: "FAQs" },
        { href: "/contact", label: "Contact" },
        { href: "/sitemap-index.xml", label: "XML sitemap index" },
      ],
      externalLinks: [{ href: site.contact.whatsappUrl, label: "WhatsApp link listed in contact section" }],
      technical: [
        { label: "Source", value: "src/app/llms.txt/route.ts using getLlmsContent() from src/lib/data.ts." },
        { label: "Rendering", value: "force-static." },
        { label: "Caching", value: "Cache-Control public, max-age=3600, stale-while-revalidate=86400." },
        { label: "Content-Type", value: "text/plain; charset=utf-8." },
        { label: "FAQ coverage", value: `${faqGroups.faqPage?.length ?? 0} FAQ-page answers embedded.` },
        { label: "Disclaimer", value: "States it does not guarantee crawling, indexing or AI citations." },
      ],
      sections: [
        { name: "Sections", detail: "What customers can do, important pages, categories, eligible brands, eligible platforms, guides, FAQs, contact, quotation guidance and assistant information." },
      ],
    }),
    endpoint({
      id: "tech-manifest",
      route: "/manifest.webmanifest",
      name: "Web app manifest",
      pageType: "Metadata route",
      description: "PWA manifest with site name, description, start URL, theme colors and icons.",
      technical: [
        { label: "Source", value: "src/app/manifest.ts (Next.js MetadataRoute.Manifest)." },
        { label: "Display", value: "standalone; start_url=/." },
        { label: "Theme colors", value: "background #0b131e; theme #0f1f33." },
        { label: "Icons", value: "/icon-192.png (192×192), /apple-touch-icon.png (180×180)." },
      ],
      sections: [{ name: "Manifest fields", detail: "name, short_name, description, start_url, display, background_color, theme_color, icons." }],
    }),
    endpoint({
      id: "tech-api-parts",
      route: "/api/parts",
      name: "Parts listing API",
      pageType: "API route",
      description: "Rate-limited JSON endpoint for catalogue listing with the same filters as /parts.",
      robots: "Disallowed in robots.txt (/api/); JSON, no-store",
      technical: [
        { label: "Method / auth", value: "GET; public with per-IP rate limit 60 requests / 60 seconds." },
        { label: "Caching", value: "Cache-Control: no-store." },
        { label: "Filters", value: "q, category, brand, platform, availability, sort, page (clamped 1..100000)." },
        { label: "Response", value: "PartPageResult JSON with searchText removed from each part." },
      ],
      sections: [{ name: "Consumers", detail: "Catalogue filtering/search UI and internal tooling." }],
    }),
    endpoint({
      id: "tech-api-search",
      route: "/api/search",
      name: "Quick search API",
      pageType: "API route",
      description: "Rate-limited JSON search endpoint returning up to 8 matching parts for the global search component.",
      robots: "Disallowed in robots.txt (/api/); JSON, no-store",
      technical: [
        { label: "Method / auth", value: "GET; public with per-IP rate limit 60 requests / 60 seconds." },
        { label: "Caching", value: "Cache-Control: no-store." },
        { label: "Query rules", value: "Query shorter than 2 characters returns an empty result list." },
        { label: "Response", value: "query, results[] (id, slug, partNumber, title, brandName, brandSlug, categoryName, categorySlug, nsn, cage)." },
      ],
      sections: [{ name: "Consumers", detail: "GlobalSearch and assistant lookup." }],
    }),
    endpoint({
      id: "tech-api-health",
      route: "/api/health",
      name: "Health check API",
      pageType: "API route",
      description: "Simple readiness endpoint returning service status.",
      robots: "Disallowed in robots.txt (/api/); JSON, no-store",
      technical: [
        { label: "Method", value: "GET; no rate limit." },
        { label: "Caching", value: "Cache-Control: no-store." },
        { label: "Response", value: "{ status: \"ok\", service: \"turboiron-web\" }." },
      ],
      sections: [{ name: "Purpose", detail: "Deployment/monitoring health probe." }],
    }),
    endpoint({
      id: "tech-api-chat",
      route: "/api/chat",
      name: "Contact assistant API",
      pageType: "API route",
      description: "Rate-limited assistant endpoint that answers questions using public site content and part lookup.",
      robots: "Disallowed in robots.txt (/api/); JSON, no-store",
      technical: [
        { label: "Method / auth", value: "POST; per-IP rate limit 30 requests / 60 seconds." },
        { label: "Validation", value: "Zod schema: message 2..500 characters, strict object." },
        { label: "Caching", value: "Cache-Control: no-store." },
        { label: "Behaviour", value: "Returns answer plus up to 3 source links; avoids unverified pricing, stock, lead time or certification claims." },
      ],
      sections: [{ name: "Consumers", detail: "ContactAssistantDock chat widget." }],
    }),
    endpoint({
      id: "tech-api-contact",
      route: "/api/contact",
      name: "Contact form API",
      pageType: "API route",
      description: "Handles contact form submissions with validation, spam protection and email delivery.",
      robots: "Disallowed in robots.txt (/api/); JSON, no-store",
      technical: [
        { label: "Method / auth", value: "POST; per-IP rate limit 5 requests / 10 minutes." },
        { label: "Validation", value: "Zod schema: name, workEmail, phone, company, message, website honeypot, formTimeToken, turnstileToken, pageUrl." },
        { label: "Spam protection", value: "Honeypot field, signed time token, Cloudflare Turnstile verification." },
        { label: "Email handling", value: "Uses src/lib/mailer.ts; live email depends on environment configuration." },
      ],
      sections: [{ name: "Consumers", detail: "GetInTouchForm on /contact and home page." }],
    }),
    endpoint({
      id: "tech-api-enquiry",
      route: "/api/enquiry",
      name: "Quote enquiry API",
      pageType: "API route",
      description: "Handles part quote/enquiry submissions from the quote modal with validation, spam protection and email delivery.",
      robots: "Disallowed in robots.txt (/api/); JSON, no-store",
      technical: [
        { label: "Method / auth", value: "POST; per-IP rate limit 5 requests / 10 minutes." },
        { label: "Validation", value: "Zod schema: contact details, entityId, quantity, equipmentModel, condition enum, documents[], destination, honeypot, tokens, pageUrl." },
        { label: "Spam protection", value: "Honeypot, form time token, Cloudflare Turnstile." },
      ],
      sections: [{ name: "Consumers", detail: "QuoteModal / QuoteProvider used across catalogue and part pages." }],
    }),
    endpoint({
      id: "tech-api-form-token",
      route: "/api/form-token",
      name: "Form time-token API",
      pageType: "API route",
      description: "Issues signed form time tokens for the contact and enquiry forms.",
      robots: "Disallowed in robots.txt (/api/); JSON, no-store",
      technical: [
        { label: "Method / auth", value: "GET; per-IP rate limit 60 requests / 60 seconds." },
        { label: "Caching", value: "Cache-Control: no-store; Pragma: no-cache." },
        { label: "Failure mode", value: "503 when form token signing is not configured; 429 when rate limited." },
      ],
      sections: [{ name: "Consumers", detail: "GetInTouchForm and QuoteModal." }],
    }),
    endpoint({
      id: "tech-products-redirect",
      route: "/products",
      name: "Legacy catalogue redirect",
      pageType: "Legacy redirect",
      description: "Permanent redirect from legacy /products URL to /parts.",
      robots: "Not blocked; redirect followed to /parts",
      internalLinks: [{ href: "/parts", label: "Redirect destination" }],
      technical: [{ label: "Source", value: "src/app/products/page.tsx → redirect('/parts')." }, { label: "Sitemap", value: "Not included." }],
      sections: [{ name: "Behaviour", detail: "Compatibility route only; canonical catalogue lives at /parts." }],
    }),
    endpoint({
      id: "tech-products-slug-redirect",
      route: "/products/[slug]",
      name: "Legacy product detail redirect",
      pageType: "Legacy redirect",
      description: "Redirects legacy product detail URLs to canonical /parts/[slug].",
      robots: "Not blocked; redirect followed to /parts/[slug]",
      internalLinks: [{ href: "/parts/{slug}", label: "Redirect destination" }],
      technical: [{ label: "Source", value: "src/app/products/[slug]/page.tsx → redirect('/parts/' + encodeURIComponent(slug))." }, { label: "Sitemap", value: "Not included." }],
      sections: [{ name: "Behaviour", detail: "Preserves legacy inbound links without duplicating part content." }],
    }),
    endpoint({
      id: "tech-not-found",
      route: "/* (not found)",
      name: "404 not-found page",
      pageType: "Error page",
      description: "Global not-found state with recovery links to home and the parts catalogue.",
      robots: "noindex, nofollow, nocache, nosnippet",
      internalLinks: [{ href: "/", label: "Home" }, { href: "/parts", label: "Browse catalogue" }],
      technical: [
        { label: "Source", value: "src/app/not-found.tsx." },
        { label: "Metadata", value: "title 'Page not found'; robots index:false, follow:false, nocache:true, nosnippet:true." },
        { label: "Response", value: "HTTP 404 with noindex metadata." },
      ],
      sections: [{ name: "Content", detail: "Empty-state message with Home and Browse catalogue buttons." }],
    }),
  ];
}

export async function buildSeoAudit(): Promise<AuditDataset> {
  const [
    index,
    brands,
    categories,
    platforms,
    guides,
    faqGroups,
    siteContent,
    site,
    sitemapChunks,
    chunkZeroEntries,
  ] = await Promise.all([
    getSearchIndex(),
    getBrands(),
    getCategories(),
    getPlatforms(),
    getGuides(),
    getFaqGroups(),
    getSiteContent(),
    getSiteConfig(),
    generateSitemaps(),
    pageEntries(),
  ]);
  const faqSections = siteContent.faqSections;

  const indexablePartsCount = index.filter((item) => item.seoIndexable).length;
  const indexableBrands = brands.filter((item) => item.count >= 3);
  const indexablePlatforms = platforms.filter((item) => item.partCount >= 3);

  const staticPages = staticPageSpecs(site, faqGroups).map((spec) => buildStaticPage(spec, site));
  const templatePages = templateSpecs(site).map((spec) => buildTemplatePage(spec, site));
  const brandPages = brands.map((brand) => buildBrandAudit(brand, site, categories, faqGroups.brand?.length ?? 0));
  const categoryPages = categories.map((category) => buildCategoryAudit(category, site, faqGroups.category?.length ?? 0));
  const platformPages = platforms.map((platform) => buildPlatformAudit(platform, site, faqGroups.platform?.length ?? 0));
  const guidePages = guides.map((guide) => buildGuideAudit(guide, guides, site, faqGroups.guide?.length ?? 0));
  const technicalPages = buildTechnicalPages(site, faqGroups);

  const pages: PageAudit[] = [
    ...staticPages,
    ...templatePages,
    ...brandPages,
    ...categoryPages,
    ...platformPages,
    ...guidePages,
    ...technicalPages,
  ];

  const sitemapChunkRows: SitemapChunkAudit[] = sitemapChunks.map(({ id }) => {
    if (id === 0) {
      return {
        id,
        url: "/sitemaps/0.xml",
        scope: "Static pages, brands, categories, platforms and guides",
        count: chunkZeroEntries.length,
      };
    }
    const start = (id - 1) * SITEMAP_CHUNK;
    const count = Math.max(0, Math.min(SITEMAP_CHUNK, indexablePartsCount - start));
    return {
      id,
      url: `/sitemaps/${id}.xml`,
      scope: `Indexable parts ${(start + 1).toLocaleString("en-US")}–${(start + count).toLocaleString("en-US")}`,
      count,
    };
  });

  const schemas = [
    ...new Set(
      [...pages].flatMap((page) =>
        page.schema
          .split("; ")
          .flatMap((value) => value.split(", "))
          .map((value) => value.replace(/ (JSON-LD|schema|with .*)$/i, "").trim()),
      ),
    ),
  ].filter((schema) => schema && schema !== "—" && schema !== "Not emitted for this internal route beyond global chrome");

  const authConfigured = Boolean(process.env.SEO_USER && process.env.SEO_PASSWORD);

  return {
    generatedAt: new Date().toISOString(),
    siteName: site.name,
    domain: site.domain,
    contact: {
      salesEmail: site.contact.salesEmail,
      generalEmail: site.contact.generalEmail,
      phone: site.contact.phone,
      whatsappUrl: site.contact.whatsappUrl,
      address: site.contact.address,
    },
    overview: {
      totalBrands: brands.length,
      indexableBrands: indexableBrands.length,
      totalCategories: categories.length,
      totalPlatforms: platforms.length,
      indexablePlatforms: indexablePlatforms.length,
      noindexPlatforms: platforms.length - indexablePlatforms.length,
      totalGuides: guides.length,
      guidesWithDates: guides.filter((guide) => guide.publishedAt && !Number.isNaN(Date.parse(guide.publishedAt))).length,
      templateCount: templatePages.length,
      sitemapChunks: sitemapChunkRows,
      sitemapUrlCount: sitemapChunkRows.reduce((total, chunk) => total + chunk.count, 0),
      sitemapChunkSize: SITEMAP_CHUNK,
      schemas,
      aiCrawlers: AI_CRAWLERS,
      authConfigured,
      faqCounts: {
        page: faqGroups.faqPage?.length ?? 0,
        home: faqGroups.home?.length ?? 0,
        groups: faqSections.map((section) => ({
          key: section.key,
          label: section.label,
          count: faqGroups[section.key]?.length ?? 0,
        })),
      },
    },
    pages,
  };
}

export type { AuditDataset };
