import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";
import { getPlatforms, getFAQs, getSiteConfig } from "@/lib/data";
import { PageFaqs } from "@/components/seo/PageFaqs";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { DirectoryLinkCard } from "@/components/catalog/EntityLanding";

export const metadata: Metadata = createPageMetadata({ title: "Gas Turbine Equipment Platforms", description: "Explore turbine equipment platforms and related industrial component references.", path: "/platforms" });
export default async function PlatformsPage() {
  const [platforms, faqs, site] = await Promise.all([getPlatforms(), getFAQs("static"), getSiteConfig()]);
  const groups = new Map<string, typeof platforms>();
  for (const platform of platforms) { const key = platform.group || "Other equipment"; groups.set(key, [...(groups.get(key) ?? []), platform]); }
  const collectionSchema = { "@context": "https://schema.org", "@type": "CollectionPage", "@id": `${site.domain}/platforms#collection`, name: "Gas Turbine Equipment Platforms", description: "Browse turbine equipment families and associated industrial component references.", url: `${site.domain}/platforms` };
  return <div className="page-shell"><div className="container"><JsonLd data={collectionSchema}/><Breadcrumbs siteDomain={site.domain} items={[{label:"Home",href:"/"},{label:"Platforms"}]}/><div className="page-intro"><div><span className="eyebrow">Equipment platforms</span><h1>Turbine platforms and systems</h1><p>Browse component references associated with each equipment family. Include the exact model, configuration and drawing details when requesting a quotation.</p></div></div>{Array.from(groups.entries()).map(([group, rows]) => <section className="brand-directory-group" key={group}><header><h2>{group}</h2></header><div className="directory-grid">{rows.map((platform) => <DirectoryLinkCard key={platform.slug} href={`/platforms/${platform.slug}`} title={platform.name} subtitle={platform.description} icon={platform.icon ?? "turbine"}/>)}</div></section>)}<PageFaqs items={faqs} title="Platform and taxonomy questions" id="platforms-faq"/></div></div>;
}
