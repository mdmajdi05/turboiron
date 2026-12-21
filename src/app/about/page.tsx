import type { Metadata } from "next";
import Link from "next/link";
import { createPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { QuickAnswerBox } from "@/components/seo/QuickAnswerBox";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import { JsonLd } from "@/components/seo/JsonLd";
import { getAboutContent, getFAQs, getIndustries, getSiteConfig } from "@/lib/data";
import { Icon } from "@/components/ui/Icon";
import { CardEmblem } from "@/components/ui/CardEmblem";
import { QuoteButton } from "@/components/enquiry/QuoteButton";

export const metadata: Metadata = createPageMetadata({
  title: "About TurboIron | Industrial Parts Sourcing",
  description: "Learn about TurboIron’s quote-led sourcing support for gas turbine and industrial spare parts, OEM references and multi-manufacturer requirements.",
  path: "/about",
});

export default async function AboutPage() {
  const [about, faqs, site, industries] = await Promise.all([
    getAboutContent(),
    getFAQs("static"),
    getSiteConfig(),
    getIndustries(),
  ]);

  const pageSchema = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${site.domain}/about#webpage`,
    name: "About TurboIron",
    url: `${site.domain}/about`,
    description: about.intro,
    about: { "@type": "Organization", name: site.name, url: site.domain },
  };

  return (
    <div className="page-shell ab2-shell">
      <div className="container">
        <Breadcrumbs siteDomain={site.domain} items={[{ label: "Home", href: "/" }, { label: "About" }]} />
        <JsonLd data={pageSchema} />

        {/* 1. Split Hero Banner */}
        <header className="ab2-hero">
          <div className="ab2-hero-copy">
            <span className="ab2-pill">About TurboIron · Houston</span>
            <h1>Industrial spare-parts sourcing built around your exact requirement</h1>
            <p className="ab2-hero-lede">{about.intro}</p>
            <div className="ab2-hero-actions">
              <QuoteButton label="Request a quote" />
              <Link href="/parts" className="button button-secondary ab2-btn-ghost">
                Browse parts <Icon name="arrow-right" size={16} />
              </Link>
            </div>
          </div>

          <aside className="ab2-hero-aside" aria-label="Sourcing highlights">
            <div className="ab2-aside-row">
              <span className="ab2-aside-icon"><Icon name="layers" size={20} /></span>
              <div>
                <strong>Multi-OEM Coverage</strong>
                <span>Gas turbine &amp; industrial equipment references</span>
              </div>
            </div>
            <div className="ab2-aside-row">
              <span className="ab2-aside-icon"><Icon name="shield-check" size={20} /></span>
              <div>
                <strong>Quote-Led Verification</strong>
                <span>Condition, fitment &amp; lead time confirmed per quote</span>
              </div>
            </div>
            <div className="ab2-aside-row">
              <span className="ab2-aside-icon"><Icon name="globe" size={20} /></span>
              <div>
                <strong>Global Coordination</strong>
                <span>Consolidated RFQs from our Houston sales desk</span>
              </div>
            </div>
          </aside>
        </header>

        {/* 2. Quick Answer Callout */}
        <div className="ab2-qa-wrap">
          <QuickAnswerBox
            title="What does TurboIron help customers with?"
            text="TurboIron supports industrial buyers and maintenance teams with part-number-led sourcing enquiries for gas turbine and industrial equipment components. Customers can share OEM identifiers, manufacturer details and equipment context, then review the part-specific information and commercial terms confirmed in a quotation."
          />
        </div>

        {/* 3. Focus & Quality Bento */}
        <section className="ab2-bento" aria-label="Business focus and quality">
          <article className="ab2-bento-card ab2-bento-dark">
            <span className="ab2-num">01 / Focus</span>
            <h2>Our business focus</h2>
            <p>{about.focusIntro}</p>
          </article>
          <article className="ab2-bento-card ab2-bento-light">
            <span className="ab2-num">02 / Quality</span>
            <h2>Quality &amp; reliability</h2>
            <p>{about.qualityIntro}</p>
          </article>
        </section>

        {/* 4. Capabilities & Industries */}
        <section className="ab2-section">
          <div className="ab2-section-head">
            <span className="ab2-num">03 / Capabilities</span>
            <h2>Equipment and components we support</h2>
            <p>{about.industryIntro}</p>
          </div>

          <div className="ab2-chip-grid">
            {industries.map((industry) => (
              <span className="ab2-chip" key={industry.id}>
                <Icon name={industry.icon ?? "factory"} size={15} strokeWidth={1.75} />
                {industry.name}
              </span>
            ))}
          </div>

          <div className="ab2-focus-grid">
            {about.focusAreas.map((item) => (
              <article className="ab2-focus-card" key={item.title}>
                <CardEmblem name={item.icon} size={46} />
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* 5. Sourcing Approach Timeline */}
        <section className="ab2-section ab2-process-band">
          <div className="ab2-section-head">
            <span className="ab2-num">04 / Process</span>
            <h2>Our approach to your requirement</h2>
            <p>{about.approachIntro}</p>
          </div>

          <div className="ab2-steps">
            {about.approachSteps.map((step, i) => (
              <article className="ab2-step" key={step.title}>
                <span className="ab2-step-badge">{String(i + 1).padStart(2, "0")}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* 6. Why Work With TurboIron */}
        <section className="ab2-section">
          <div className="ab2-section-head">
            <span className="ab2-num">05 / Advantage</span>
            <h2>Why work with TurboIron</h2>
          </div>

          <ul className="ab2-reasons">
            {about.whyItems.map((item) => (
              <li className="ab2-reason" key={item}>
                <span className="ab2-reason-icon"><Icon name="check-circle" size={18} /></span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* 7. Direct Contact CTA Banner */}
        <section className="ab2-cta">
          <div className="ab2-cta-copy">
            <span className="ab2-pill">Direct Contact</span>
            <h2>Talk with the TurboIron team</h2>
            <p>{about.closing}</p>
            <div className="ab2-cta-btns">
              <QuoteButton label="Request a quote" />
              <Link href="/contact" className="button button-secondary ab2-btn-ghost">
                Open contact form <Icon name="arrow-right" size={16} />
              </Link>
            </div>
          </div>

          <div className="ab2-cta-list">
            <a href={`mailto:${site.contact.salesEmail}`}>
              <Icon name="mail" size={16} />
              <span>{site.contact.salesEmail}</span>
            </a>
            <a href={`mailto:${site.contact.generalEmail}`}>
              <Icon name="mail" size={16} />
              <span>{site.contact.generalEmail}</span>
            </a>
            <a href={`tel:${site.contact.phone.replace(/[^+0-9]/g, "")}`}>
              <Icon name="phone" size={16} />
              <span>{site.contact.phone}</span>
            </a>
            <div>
              <Icon name="map-pin" size={16} />
              <span>{site.contact.address}</span>
            </div>
          </div>
        </section>

        {/* 8. FAQs */}
        <section className="section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">FAQs</span>
              <h2>About our sourcing process</h2>
            </div>
          </div>
          <FaqAccordion items={faqs} idPrefix="about-faq" />
        </section>
      </div>
    </div>
  );
}
