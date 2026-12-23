import type { Metadata } from "next";
import Link from "next/link";
import { createPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { getGuides, getFAQs, getSiteConfig } from "@/lib/data";
import { PageFaqs } from "@/components/seo/PageFaqs";
import { CardEmblem } from "@/components/ui/CardEmblem";
import { JsonLd } from "@/components/seo/JsonLd";
import { Icon } from "@/components/ui/Icon";

export const metadata: Metadata = createPageMetadata({
  title: "Industrial Procurement & Turbine Spare Parts Guides",
  description: "Practical reference guides for gas turbine components, part identification, industrial spare-parts RFQs and maintenance procurement.",
  path: "/blog",
});

function getReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.ceil(words / 210));
}

export default async function BlogPage() {
  const [guides, faqs, site] = await Promise.all([getGuides(), getFAQs("static"), getSiteConfig()]);
  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${site.domain}/blog#collection`,
    name: "TurboIron Procurement Guides",
    description: "Practical guides for industrial part identification, turbine maintenance requirements and procurement enquiries.",
    url: `${site.domain}/blog`,
  };

  return (
    <div className="page-shell blog-page-shell">
      <div className="container">
        <JsonLd data={collectionSchema} />
        <Breadcrumbs siteDomain={site.domain} items={[{ label: "Home", href: "/" }, { label: "Blog" }]} />

        <header className="blog-hero-redesign">
          <div className="blog-hero-copy">
            <span className="eyebrow">Knowledge centre</span>
            <h1>Industrial procurement &amp; <span className="blog-title-accent">technical guides</span></h1>
            <p>Clear, practical guidance for identifying components, preparing quotation requests and coordinating industrial spare-parts requirements.</p>
            <div className="blog-hero-topics" aria-label="Guide topics">
              <span><Icon name="scan-search" size={14} /> Part identification</span>
              <span><Icon name="clipboard" size={14} /> RFQ preparation</span>
              <span><Icon name="shield-check" size={14} /> Maintenance planning</span>
            </div>
          </div>
          <div className="blog-hero-visual" aria-hidden="true">
            <span className="blog-hero-orbit" />
            <div className="blog-hero-visual-top">
              <span>TI / KNOWLEDGE BASE</span>
              <span>FIELD NOTES</span>
            </div>
            <div className="blog-hero-emblem"><CardEmblem name="book-open" size={76} /></div>
            <div className="blog-hero-visual-bottom">
              <span>Procurement briefings</span>
              <span>Reference library</span>
            </div>
          </div>
        </header>

        {guides.length > 0 && (() => {
          const [featured, ...rest] = guides;
          return (
            <>
              <Link className="blog-featured-split" href={`/blog/${featured.slug}`}>
                <div className="blog-featured-visual" aria-hidden="true">
                  <div className="blog-guide-art-top">
                    <span className="blog-guide-art-kicker">FEATURED BRIEFING</span>
                    <span className="blog-guide-art-index">01</span>
                  </div>
                  <div className="blog-featured-emblem"><CardEmblem name="file-text" size={64} /></div>
                  <div className="blog-guide-art-bottom">
                    <span>{featured.category}</span>
                    <span>{getReadingTime(featured.content)} MIN READ</span>
                  </div>
                </div>
                <div className="blog-featured-body">
                  <div className="blog-guide-meta">
                    <span className="blog-cat-badge">{featured.category}</span>
                    <span>{getReadingTime(featured.content)} min read</span>
                  </div>
                  <h2>{featured.title}</h2>
                  <p>{featured.excerpt}</p>
                  <span className="guide-status blog-guide-link">Read featured guide <Icon name="arrow-right" size={16} /></span>
                </div>
              </Link>

              {rest.length > 0 && (
                <section className="blog-grid-section">
                  <div className="blog-grid-header">
                    <div>
                      <span className="eyebrow">All Field Notes</span>
                      <h2>More procurement &amp; parts references</h2>
                    </div>
                  </div>
                  <div className="blog-cards-3col">
                    {rest.map((guide, idx) => (
                      <Link className="blog-card-clean" href={`/blog/${guide.slug}`} key={guide.slug}>
                        <div className="blog-card-art" aria-hidden="true">
                          <span className="blog-card-art-index">{String(idx + 2).padStart(2, "0")}</span>
                          <CardEmblem name="file-text" size={44} />
                          <span className="blog-card-art-rule" />
                        </div>
                        <div className="blog-card-top">
                          <span className="blog-cat-badge">{guide.category}</span>
                          <span className="blog-read-time">{getReadingTime(guide.content)} min read</span>
                        </div>
                        <h3>{guide.title}</h3>
                        <p>{guide.excerpt}</p>
                        <div className="blog-card-foot">
                          <span className="guide-status blog-guide-link">Read guide <Icon name="arrow-right" size={14} /></span>
                          <span className="blog-card-arrow"><Icon name="arrow-up-right" size={15} /></span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              )}
            </>
          );
        })()}

        <PageFaqs items={faqs} title="FAQs" id="guides-faq" />
      </div>
    </div>
  );
}
