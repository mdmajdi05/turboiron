import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { getCategories, getFAQs, getSiteConfig } from "@/lib/data";
import { PageFaqs } from "@/components/seo/PageFaqs";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { Icon } from "@/components/ui/Icon";
import { CardEmblem } from "@/components/ui/CardEmblem";

export const metadata: Metadata = createPageMetadata({ title: "Industrial Spare Parts Categories", description: "Explore gas turbine and industrial component categories, from turbine assemblies and controls to valves, pumps and instrumentation.", path: "/categories" });
export default async function CategoriesPage() {
  const [categories, faqs, site] = await Promise.all([getCategories(), getFAQs("static"), getSiteConfig()]);
  const collectionSchema = { "@context": "https://schema.org", "@type": "CollectionPage", "@id": `${site.domain}/categories#collection`, name: "Industrial Spare Parts Categories", description: "Browse component groups for gas turbine systems and industrial plant equipment.", url: `${site.domain}/categories` };
  return (
    <div className="page-shell categories-page-shell">
      <div className="container">
        <JsonLd data={collectionSchema}/>
        <Breadcrumbs siteDomain={site.domain} items={[{ label: "Home", href: "/" }, { label: "Categories" }]}/>
        <header className="tax-hero-banner">
          <div className="tax-hero-copy">
            <span className="eyebrow">Component directory</span>
            <h1>Parts categories</h1>
            <p>Browse component groups for gas turbine systems, plant equipment, controls, instrumentation and mechanical assemblies.</p>
          </div>
          <div className="tax-hero-stats">
            <div className="tax-stat-box"><strong>50M+</strong><span>Products</span></div>
            <div className="tax-stat-box"><strong>100+</strong><span>OEM Brands</span></div>
          </div>
        </header>
        <div className="directory-grid directory-grid-polished">
          {categories.sort((a,b) => Number(b.isPrimary)-Number(a.isPrimary) || a.name.localeCompare(b.name)).map((category) => (
            <Link className="directory-card directory-card-polished" href={`/categories/${category.slug}`} key={category.slug}>
              <span className="directory-card-main">
                <CardEmblem name={category.icon ?? "package"} size={46} className="directory-card-icon" />
                <span className="directory-card-copy">
                  <strong>{category.name}</strong>
                  <small>{category.description}</small>
                  {category.isPrimary && <em className="taxonomy-tag">Primary category</em>}
                </span>
              </span>
              <span className="directory-card-count">Explore<Icon name="arrow-up-right" size={16}/></span>
            </Link>
          ))}
        </div>
        <PageFaqs items={faqs} title="Category questions" id="categories-faq"/>
      </div>
    </div>
  );
}
