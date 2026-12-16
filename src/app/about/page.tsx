import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { QuickAnswerBox } from "@/components/seo/QuickAnswerBox";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import { JsonLd } from "@/components/seo/JsonLd";
import { getAboutContent, getFAQs, getIndustries, getSiteConfig } from "@/lib/data";
import { Icon } from "@/components/ui/Icon";
import { CardEmblem } from "@/components/ui/CardEmblem";

export const metadata: Metadata = createPageMetadata({
  title: "About TurboIron | Industrial Parts Sourcing",
  description: "Learn about TurboIron’s quote-led sourcing support for gas turbine and industrial spare parts, OEM references and multi-manufacturer requirements.",
  path: "/about",
});

export default async function AboutPage() {
  const [about, faqs, site, industries] = await Promise.all([getAboutContent(), getFAQs("static"), getSiteConfig(), getIndustries()]);
  const pageSchema = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${site.domain}/about#webpage`,
    name: "About TurboIron",
    url: `${site.domain}/about`,
    description: about.intro,
    about: { "@type": "Organization", name: site.name, url: site.domain },
  };

  return <div className="page-shell"><div className="container">
    <Breadcrumbs siteDomain={site.domain} items={[{ label: "Home", href: "/" }, { label: "About" }]} />
    <JsonLd data={pageSchema} />
    <div className="about-redesign">
      <header className="about-hero-split">
        <div className="about-hero-copy">
          <span className="eyebrow">About TurboIron</span>
          <h1>Industrial spare-parts sourcing built around your equipment requirements</h1>
          <p className="editorial-lede">{about.intro}</p>
        </div>
        <aside className="about-hero-card">
          <span className="about-hero-badge">Houston Sourcing Hub</span>
          <h2>Part-number-led precision</h2>
          <p>Share OEM identifiers, manufacturer details, and equipment context to receive confirmed part-specific quotations.</p>
          <div className="about-hero-metrics">
            <div><strong>Multi-OEM</strong><span>Turbine &amp; Industrial</span></div>
            <div><strong>Quote-Led</strong><span>Verified Lead Times</span></div>
          </div>
        </aside>
      </header>

      <QuickAnswerBox title="What does TurboIron help customers with?" text="TurboIron supports industrial buyers and maintenance teams with part-number-led sourcing enquiries for gas turbine and industrial equipment components. Customers can share OEM identifiers, manufacturer details and equipment context, then review the part-specific information and commercial terms confirmed in a quotation." />

      <div className="about-two-col">
        <section className="about-panel">
          <span className="eyebrow">01 / Focus</span>
          <h2>Our business focus</h2>
          <p>{about.focusIntro}</p>
        </section>
        <section className="about-panel">
          <span className="eyebrow">02 / Quality</span>
          <h2>Quality &amp; reliability</h2>
          <p>{about.qualityIntro}</p>
        </section>
      </div>

      <section className="about-section-block">
        <div className="about-section-head">
          <span className="eyebrow">03 / Capabilities</span>
          <h2>Equipment and components we support</h2>
          <p>{about.industryIntro}</p>
        </div>
        <div className="industry-chip-list">{industries.map((industry) => <span className="industry-chip" key={industry.id}><Icon name={industry.icon ?? "factory"} size={16} strokeWidth={1.5}/>{industry.name}</span>)}</div>
        <div className="about-focus-grid">{about.focusAreas.map((item) => <article className="about-focus-card" key={item.title}><CardEmblem name={item.icon} size={48}/><h3>{item.title}</h3><p>{item.text}</p></article>)}</div>
      </section>

      <section className="about-section-block">
        <div className="about-section-head">
          <span className="eyebrow">04 / Process</span>
          <h2>Our approach to your requirement</h2>
          <p>{about.approachIntro}</p>
        </div>
        <div className="about-steps-grid">
          {about.approachSteps.map((step, i) => (
            <div className="about-step-card" key={step.title}>
              <span className="about-step-num">{String(i + 1).padStart(2, "0")}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="about-section-block">
        <div className="about-section-head">
          <span className="eyebrow">05 / Advantage</span>
          <h2>Why work with TurboIron</h2>
        </div>
        <ul className="about-reasons-grid">{about.whyItems.map((item) => <li key={item}><Icon name="check-circle" size={18}/><span>{item}</span></li>)}</ul>
      </section>

      <section className="about-cta-banner">
        <div>
          <span className="eyebrow">Direct Contact</span>
          <h2>Talk with the TurboIron team</h2>
          <p>{about.closing}</p>
        </div>
        <div className="about-cta-details">
          <a href={`mailto:${site.contact.salesEmail}`}><Icon name="mail" size={16}/>{site.contact.salesEmail}</a>
          <a href={`mailto:${site.contact.generalEmail}`}><Icon name="mail" size={16}/>{site.contact.generalEmail}</a>
          <a href={`tel:${site.contact.phone.replace(/[^+0-9]/g, "")}`}><Icon name="phone" size={16}/>{site.contact.phone}</a>
          <span><Icon name="map-pin" size={16}/>{site.contact.address}</span>
        </div>
      </section>
    </div>
    <section className="section"><div className="section-heading"><div><span className="eyebrow">FAQs</span><h2>About our sourcing process</h2></div></div><FaqAccordion items={faqs} idPrefix="about-faq"/></section>
  </div></div>;
}
