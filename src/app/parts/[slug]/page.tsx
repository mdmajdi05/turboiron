import type { Metadata } from "next";
import { getSiteConfig, getFAQs } from "@/lib/data";
import { createPageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { getPartBySlug, getRelatedParts } from "@/lib/catalog";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { QuickAnswerBox } from "@/components/seo/QuickAnswerBox";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import { PartGrid } from "@/components/catalog/PartGrid";
import { QuoteButton } from "@/components/enquiry/QuoteButton";
import { PartDetailVisual } from "@/components/catalog/PartDetailVisual";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const part = await getPartBySlug(slug);
  if (!part) return { title: "Part not found | TurboIron", robots: { index: false, follow: false, nocache: true, nosnippet: true } };
  return createPageMetadata({
    title: `${part.partNumber} ${part.brandName} Spare Part`,
    description: `${part.title}. Request a quotation for ${part.partNumber} by ${part.brandName} from TurboIron.`,
    path: `/parts/${part.slug}`,
    noindex: !part.seoIndexable,
  });
}

export default async function PartDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const part = await getPartBySlug(slug);
  if (!part) notFound();

  const [faqs, related, site] = await Promise.all([
    getFAQs("part", { partNumber: part.partNumber, brandName: part.brandName, categoryName: part.categoryName }),
    getRelatedParts(part, 4),
    getSiteConfig(),
  ]);
  const specifications = Object.entries(part.specs ?? {}).filter(([, value]) => ["string", "number", "boolean"].includes(typeof value));
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: part.title || part.partNumber,
    sku: part.partNumber,
    mpn: part.partNumber,
    description: part.description,
    category: part.categoryName,
    brand: { "@type": "Brand", name: part.brandName },
    url: `${site.domain}/parts/${part.slug}`,
    mainEntityOfPage: `${site.domain}/parts/${part.slug}`,
    additionalProperty: Object.entries(part.specs ?? {}).filter(([, value]) => ["string", "number", "boolean"].includes(typeof value)).map(([name, value]) => ({ "@type": "PropertyValue", name, value: String(value) })),
  };
  const partDescription = part.description || "Share this part number and your equipment details with TurboIron for a sourcing review.";

  return (
    <div className="page-shell part-detail-page">
      <div className="container">
        <Breadcrumbs siteDomain={site.domain} items={[{ label: "Home", href: "/" }, { label: "Parts", href: "/parts" }, { label: part.partNumber }]} />
        <JsonLd data={productSchema} />

        <section className="detail-layout part-detail-hero">
          <div className="detail-media-wrap">
            <PartDetailVisual key={part.slug} categorySlug={part.categorySlug} categoryName={part.categoryName} partSlug={part.slug} />
            <div className="detail-media-caption"><span className="detail-caption-mark" /><span>Component reference illustration</span><span className="mono-text">{part.partNumber}</span></div>
          </div>

          <div className="detail-copy">
            <div className="detail-copy-eyebrow"><span className="eyebrow">Part reference</span><span className="detail-status"><span className="status-dot" />Quote-based sourcing</span></div>
            <div className="detail-part-number mono-text">{part.partNumber}</div>
            <h1>{part.title || part.partNumber}</h1>
            <div className="detail-meta detail-taxonomy-links">
              <Link href={`/brands/${part.brandSlug}`}><span>Manufacturer</span><strong>{part.brandName}</strong></Link>
              <Link href={`/categories/${part.categorySlug}`}><span>Category</span><strong>{part.categoryName}</strong></Link>
            </div>
            <p className="detail-description">{partDescription}</p>

            <div className="detail-actions">
              <QuoteButton entityId={part.partNumber} brand={part.brandName} label="Request a quote" className="button button-primary detail-quote-button" />
              <Link href="#part-information" className="button button-secondary detail-spec-button">View part information <Icon name="chevron-down" size={15} /></Link>
            </div>
            <p className="detail-confirmation"><Icon name="info" size={15} /> Fitment, condition, availability, price and documentation are confirmed by quote.</p>
          </div>
        </section>

        <div className="detail-context-grid">
          <QuickAnswerBox
            title={`How to enquire about ${part.partNumber}`}
            text={`Include the manufacturer, equipment model or frame, application details, quantity and destination in your request. Add a drawing number or revision where available. TurboIron can review the stated requirement; fitment, condition, availability, documentation and commercial terms are confirmed by quote.`}
          />
          <aside className="detail-help-card">
            <span className="eyebrow">Need identification support?</span>
            <h2>Have a drawing or equipment reference?</h2>
            <p>Include the relevant drawing number, revision, equipment model or bill-of-material line when you request a quotation.</p>
            <Link href="/contact" className="text-link">Contact TurboIron <Icon name="arrow-right" size={15} /></Link>
          </aside>
        </div>

        <section className="section detail-spec-section" id="part-information">
          <div className="detail-section-heading">
            <div><span className="eyebrow">Identification &amp; specifications</span><h2>Part information</h2><p>Identifiers and technical details recorded for this component.</p></div>
            <span className="detail-field-note">Only available reference fields are shown</span>
          </div>
          <dl className="spec-table detail-spec-table">
            <div className="spec-row"><dt>Part number</dt><dd className="mono-text">{part.partNumber}</dd></div>
            <div className="spec-row"><dt>Manufacturer</dt><dd>{part.brandName}</dd></div>
            <div className="spec-row"><dt>Category</dt><dd>{part.categoryName}</dd></div>
            {part.nsn && <div className="spec-row"><dt>NSN</dt><dd className="mono-text">{part.nsn}</dd></div>}
            {part.cage && <div className="spec-row"><dt>CAGE</dt><dd className="mono-text">{part.cage}</dd></div>}
            {part.fsg && <div className="spec-row"><dt>FSG</dt><dd className="mono-text">{part.fsg}</dd></div>}
            {part.fsc && <div className="spec-row"><dt>FSC</dt><dd className="mono-text">{part.fsc}</dd></div>}
            {specifications.map(([key, value]) => (
              <div className="spec-row" key={key}>
                <dt>{key.replace(/([A-Z])/g, " $1").replace(/^./, (character) => character.toUpperCase())}</dt>
                <dd>{String(value)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="section detail-faq">
          <div className="section-heading"><div><span className="eyebrow">Part-specific questions</span><h2>About this part enquiry</h2><p>Information that can help prepare a clear sourcing request.</p></div></div>
          <FaqAccordion items={faqs} idPrefix="part-faq" />
        </section>

        {related.length > 0 && (
          <section className="section detail-related-section">
            <div className="section-heading"><div><span className="eyebrow">Related components</span><h2>Related part references</h2><p>Review other component references from the catalogue.</p></div><Link className="text-link" href="/parts">Browse catalogue <Icon name="arrow-right" size={15} /></Link></div>
            <PartGrid parts={related} />
          </section>
        )}
      </div>
    </div>
  );
}
