import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { getBrands, getCategories, getPlatforms, getFAQs, getSiteConfig } from "@/lib/data";
import { PageFaqs } from "@/components/seo/PageFaqs";
import { Icon } from "@/components/ui/Icon";
import { CardEmblem } from "@/components/ui/CardEmblem";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = createPageMetadata({
  title: "Industrial Parts Directory | TurboIron",
  description: "Explore industrial spare parts by component category, manufacturer and gas turbine equipment platform.",
  path: "/directory",
});

export default async function DirectoryPage() {
  const [brands, categories, platforms, faqs, site] = await Promise.all([getBrands(), getCategories(), getPlatforms(), getFAQs("static"), getSiteConfig()]);
  const primaryCategories = categories.filter((category) => category.isPrimary).sort((a, b) => a.name.localeCompare(b.name));
  const featuredPlatforms = platforms.filter((platform) => platform.group).slice(0, 12);
  const collectionSchema = { "@context": "https://schema.org", "@type": "CollectionPage", "@id": `${site.domain}/directory#collection`, name: "Industrial Parts Directory", description: "Browse industrial component references by category, manufacturer and equipment platform.", url: `${site.domain}/directory` };
  return <div className="page-shell"><div className="container">
    <JsonLd data={collectionSchema}/>
    <Breadcrumbs siteDomain={site.domain} items={[{ label: "Home", href: "/" }, { label: "Directory" }]} />
    <div className="page-intro"><div><span className="eyebrow">Browse TurboIron</span><h1>Find parts by category, manufacturer or platform</h1><p>Explore the component groups and equipment references relevant to your maintenance or procurement requirement.</p></div></div>
    <section className="directory-overview-grid">
      <div className="directory-overview-card"><div className="directory-overview-heading"><CardEmblem name="layers" size={44}/><h2>Component categories</h2></div><p>Browse parts by the type of equipment or component you need.</p><div className="directory-link-list">{primaryCategories.map((category) => <Link className="directory-link-row" href={`/categories/${category.slug}`} key={category.slug}><span>{category.name}</span><Icon name="arrow-up-right" size={16}/></Link>)}</div><Link className="text-link" href="/categories">All categories<Icon name="arrow-right" size={15}/></Link></div>
      <div className="directory-overview-card"><div className="directory-overview-heading"><CardEmblem name="factory" size={44}/><h2>Manufacturers</h2></div><p>Browse manufacturer references and open related components.</p><div className="directory-link-list">{brands.slice(0, 12).map((brand) => <Link className="directory-link-row" href={`/brands/${brand.slug}`} key={brand.slug}><span>{brand.name}</span><Icon name="arrow-up-right" size={16}/></Link>)}</div><Link className="text-link" href="/brands">All manufacturers<Icon name="arrow-right" size={15}/></Link></div>
      <div className="directory-overview-card"><div className="directory-overview-heading"><CardEmblem name="turbine" size={44}/><h2>Equipment platforms</h2></div><p>Explore component references associated with turbine families and related systems.</p><div className="directory-link-list">{featuredPlatforms.map((platform) => <Link className="directory-link-row" href={`/platforms/${platform.slug}`} key={platform.slug}><span>{platform.name}</span><Icon name="arrow-up-right" size={16}/></Link>)}</div><Link className="text-link" href="/platforms">All platforms<Icon name="arrow-right" size={15}/></Link></div>
    </section>
    <PageFaqs items={faqs} title="Directory and sourcing questions" id="directory-faq" />
  </div></div>;
}
