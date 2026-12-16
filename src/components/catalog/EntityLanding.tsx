import Link from "next/link";
import { CatalogListing } from "@/components/catalog/CatalogListing";
import { QuickAnswerBox } from "@/components/seo/QuickAnswerBox";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { Icon } from "@/components/ui/Icon";
import { CardEmblem } from "@/components/ui/CardEmblem";
import type { IconName } from "@/types";
import type { FAQ, PartPageResult } from "@/types";
import type { getPartFilters } from "@/lib/catalog";

export async function EntityLanding({
  kind,
  name,
  slug,
  description,
  result,
  faqs,
  filters,
  siteDomain,
}: {
  kind: "brand" | "category" | "platform";
  name: string;
  slug: string;
  description: string;
  result: PartPageResult;
  faqs: FAQ[];
  filters: Awaited<ReturnType<typeof getPartFilters>>;
  siteDomain: string;
}) {
  const entityUrl = `${siteDomain}/${kind === "brand" ? "brands" : kind === "category" ? "categories" : "platforms"}/${slug}`;
  const collectionSchema = { "@context": "https://schema.org", "@type": "CollectionPage", "@id": `${entityUrl}#collection`, name, description, url: entityUrl };
  const brandSchema = kind === "brand" ? { "@context": "https://schema.org", "@type": "Brand", name, description, url: entityUrl } : null;
  return (
    <>
      <div className="container entity-context">
        <Breadcrumbs siteDomain={siteDomain} items={[{ label: "Home", href: "/" }, { label: kind === "brand" ? "Brands" : kind === "category" ? "Categories" : "Platforms", href: `/${kind === "brand" ? "brands" : kind === "category" ? "categories" : "platforms"}` }, { label: name }]} />
        <JsonLd data={collectionSchema}/>{brandSchema && <JsonLd data={brandSchema}/> }
        <QuickAnswerBox title={`What can buyers source for ${name}?`} text={`${name} pages help industrial buyers review relevant component references by part number, manufacturer and equipment context. Check each item’s identifiers and description, then share the required part, quantity and application details with TurboIron. Fitment, condition, availability, documentation and commercial terms are confirmed for the individual enquiry by quote.`}/>
      </div>
      <CatalogListing title={name} description={description} eyebrow={`${kind} catalogue`} result={result} filters={filters} current={result.filters} />
      <div className="container"><section className="section"><div className="section-heading"><div><span className="eyebrow">FAQs</span><h2>Questions about {name}</h2></div></div><FaqAccordion items={faqs} idPrefix={`${kind}-faq`}/></section></div>
    </>
  );
}

export function DirectoryLinkCard({ href, title, subtitle, icon = "package" }: { href: string; title: string; subtitle: string; icon?: IconName }) {
  return <Link className="directory-card" href={href}><span className="directory-card-main"><CardEmblem name={icon} size={46} className="directory-card-icon" /><span className="directory-card-copy"><strong>{title}</strong><small>{subtitle}</small></span></span><span className="directory-card-count">Explore<Icon name="arrow-up-right" size={16}/></span></Link>;
}
