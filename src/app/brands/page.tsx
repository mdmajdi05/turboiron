import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";
import { getGroups, getFAQs, getSiteConfig } from "@/lib/data";
import { PageFaqs } from "@/components/seo/PageFaqs";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { BrandDirectory } from "@/components/catalog/BrandDirectory";

export const metadata: Metadata = createPageMetadata({
  title: "OEM Brands and Industrial Spare Parts Manufacturers",
  description: "Browse TurboIron manufacturer references by equipment group. Find related gas turbine and industrial component references and request a quotation.",
  path: "/brands",
});

export default async function BrandsPage() {
  const [groups, faqs, site] = await Promise.all([getGroups(), getFAQs("static"), getSiteConfig()]);
  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${site.domain}/brands#collection`,
    name: "OEM Brands and Industrial Spare Parts Manufacturers",
    description: "Browse manufacturers by equipment group and review related component references.",
    url: `${site.domain}/brands`,
  };

  return (
    <div className="page-shell">
      <div className="container">
        <JsonLd data={collectionSchema}/>
        <Breadcrumbs siteDomain={site.domain} items={[{ label: "Home", href: "/" }, { label: "Brands" }]}/>
        <header className="tax-hero-banner">
          <div className="tax-hero-copy">
            <span className="eyebrow">OEM manufacturers</span>
            <h1>Find parts by manufacturer</h1>
            <p>Choose a manufacturer to review its component references. Use the part number and equipment details when requesting a quotation.</p>
          </div>
          <div className="tax-hero-stats">
            <div className="tax-stat-box"><strong>100+</strong><span>OEM Brands</span></div>
            <div className="tax-stat-box"><strong>50M+</strong><span>Products</span></div>
          </div>
        </header>
        <BrandDirectory groups={groups}/>
        <PageFaqs items={faqs} title="Questions about manufacturers" id="brands-faq"/>
      </div>
    </div>
  );
}
