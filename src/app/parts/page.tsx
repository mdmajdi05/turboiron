import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";
import { CatalogListing } from "@/components/catalog/CatalogListing";
import { getPartFilters, listParts } from "@/lib/catalog";
import { getFAQs } from "@/lib/data";
import { PageFaqs } from "@/components/seo/PageFaqs";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { getSiteConfig } from "@/lib/data";
import type { PartFilters } from "@/types";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const one = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;

export default async function PartsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const raw: PartFilters = {
    q: one(params.q)?.slice(0, 64),
    category: one(params.category), brand: one(params.brand), platform: one(params.platform), availability: one(params.availability),
    sort: (one(params.sort) as PartFilters["sort"]) || undefined, page: Number(one(params.page) ?? 1),
  };
  const [result, filters, faqs, site] = await Promise.all([listParts(raw), getPartFilters(), getFAQs("default"), getSiteConfig()]);
  const current = { ...raw, page: result.page, sort: raw.sort ?? (raw.q ? "relevance" : "newest") };
  const collectionSchema = { "@context": "https://schema.org", "@type": "CollectionPage", "@id": `${site.domain}/parts#collection`, name: "Gas Turbine and Industrial Spare Parts", description: "Search component references by OEM part number, manufacturer, NSN, CAGE code or equipment platform.", url: `${site.domain}/parts` };
  const pageSchema = { "@context": "https://schema.org", "@type": "WebPage", "@id": `${site.domain}/parts#webpage`, name: "Gas Turbine and Industrial Spare Parts", url: `${site.domain}/parts` };
  return <><JsonLd data={pageSchema}/><JsonLd data={collectionSchema}/><div className="container"><Breadcrumbs siteDomain={site.domain} items={[{ label: "Home", href: "/" }, { label: "Parts" }]}/></div><CatalogListing title="Parts catalogue" description="Search gas turbine and industrial spare parts by OEM number, manufacturer or equipment reference. Share the part details with TurboIron to request a quotation." result={result} filters={filters} current={current} /><div className="container"><PageFaqs items={faqs} title="Parts catalogue questions" id="parts-faq" /></div></>;
}

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const params = await searchParams;
  const filtered = Object.values(params).some((value) => value !== undefined);
  return createPageMetadata({
    title: "Gas Turbine & Industrial Spare Parts",
    description: "Search industrial spare parts by OEM part number, manufacturer, NSN, CAGE code or equipment platform and request a quotation.",
    path: "/parts",
    noindex: filtered,
  });
}
