import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import { JsonLd } from "@/components/seo/JsonLd";
import { getFAQs, getSiteConfig } from "@/lib/data";

export const metadata: Metadata = createPageMetadata({
  title: "Industrial Spare Parts FAQs | TurboIron",
  description: "Answers for industrial buyers about part identification, OEM references, quotations, documentation, compatibility and delivery coordination.",
  path: "/faq",
});

export default async function FAQPage() {
  const [faqs, site] = await Promise.all([getFAQs("faqPage"), getSiteConfig()]);
  const schema = { "@context": "https://schema.org", "@type": "WebPage", "@id": `${site.domain}/faq#webpage`, name: "Industrial Spare Parts FAQs", url: `${site.domain}/faq`, description: "Answers to common questions about industrial spare-part identification, quotations and sourcing." };
  return <div className="page-shell"><div className="container">
    <Breadcrumbs siteDomain={site.domain} items={[{ label: "Home", href: "/" }, { label: "FAQs" }]} />
    <JsonLd data={schema}/>
    <div className="page-intro"><div><span className="eyebrow">Help and sourcing information</span><h1>Frequently asked questions</h1><p>Information about finding industrial components, preparing a quotation request and confirming part requirements.</p></div></div>
    <div className="faq-page-layout">
      <div className="faq-page-intro"><h2>Preparing a clear part enquiry</h2><p>Start with the part number and manufacturer, then add the equipment model, quantity and any drawing or documentation references available. The details confirmed for supply are provided in the quotation.</p></div>
      <FaqAccordion items={faqs} idPrefix="faq-page" />
    </div>
  </div></div>;
}
