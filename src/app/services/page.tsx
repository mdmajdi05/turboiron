import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import { getFAQs, getServices, getSiteConfig } from "@/lib/data";
import { CardEmblem } from "@/components/ui/CardEmblem";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = createPageMetadata({ title: "Industrial Spare Parts Sourcing Support", description: "Explore TurboIron sourcing support for industrial spare parts, technical references, documentation requests and delivery coordination.", path: "/services" });

export default async function ServicesPage() {
  const [faqs, services, site] = await Promise.all([getFAQs("static"), getServices(), getSiteConfig()]);
  const pageSchema = { "@context": "https://schema.org", "@type": "WebPage", "@id": `${site.domain}/services#webpage`, name: "Industrial Spare Parts Sourcing Support", url: `${site.domain}/services`, description: "Quote-based sourcing support for part references, equipment context, documentation requests and delivery coordination." };
  return <div className="page-shell"><div className="container"><JsonLd data={pageSchema}/><Breadcrumbs siteDomain={site.domain} items={[{label:"Home",href:"/"},{label:"Services"}]}/><div className="page-intro"><div><span className="eyebrow">Industrial sourcing support</span><h1>Services for industrial spare-part enquiries</h1><p>TurboIron provides a quote-based catalogue and supports procurement enquiries using part identifiers, equipment context and multi-OEM part lists.</p></div></div><div className="service-grid">{services.map((service)=><article key={service.title}><CardEmblem name={service.icon} size={52}/><h2>{service.title}</h2><p>{service.text}</p></article>)}</div><section className="section"><div className="section-heading"><div><span className="eyebrow">FAQs</span><h2>Service and sourcing questions</h2></div></div><FaqAccordion items={faqs} idPrefix="services-faq"/></section></div></div>;
}
