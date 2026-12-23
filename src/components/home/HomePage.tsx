import Link from "next/link";
import { GlobalSearch } from "@/components/search/GlobalSearch";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import { GetInTouchForm } from "@/components/contact/GetInTouchForm";
import { Icon } from "@/components/ui/Icon";
import { CardEmblem } from "@/components/ui/CardEmblem";
import { BrandMark } from "@/components/ui/BrandMark";
import { JsonLd } from "@/components/seo/JsonLd";
import type { Brand, BrandGroup, Category, FAQ, Guide, HomeContent, ServiceItem, SiteConfig } from "@/types";
import { QuoteButton } from "@/components/enquiry/QuoteButton";

type HomePageProps = {
  categories: Category[];
  groups: BrandGroup[];
  brands: Brand[];
  services: ServiceItem[];
  guides: Guide[];
  faqs: FAQ[];
  homeContent: HomeContent;
  site: SiteConfig;
};

const INDUSTRY_SECTORS = [
  {
    title: "Power Generation",
    icon: "zap" as const,
    body: "Heavy-duty and aeroderivative gas turbine spares, hot-gas-path hardware, and control-system components for utility and captive power plants.",
    href: "/platforms",
    tag: "Turbines",
  },
  {
    title: "Oil, Gas & Petrochemical",
    icon: "flame" as const,
    body: "Compressor, valve, actuator, and instrumentation references supporting upstream, midstream, and downstream rotating equipment.",
    href: "/categories",
    tag: "Process",
  },
  {
    title: "Marine & Offshore",
    icon: "anchor" as const,
    body: "Corrosion-resistant fittings, seals, pumps, and propulsion-adjacent spare parts sourced with full OEM cross-reference context.",
    href: "/brands",
    tag: "Offshore",
  },
  {
    title: "Industrial Processing",
    icon: "factory" as const,
    body: "Multi-OEM MRO components, sensors, bearings, and electrical assemblies consolidated into a single quotation workflow.",
    href: "/parts",
    tag: "MRO",
  },
];

export function HomePage({ categories, groups, brands, services, guides, faqs, homeContent, site }: HomePageProps) {
  const primaryCategories = categories.filter((category) => category.isPrimary).sort((a, b) => a.name.localeCompare(b.name));
  const featuredGuides = guides.slice(0, 3);
  const pageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${site.domain}/#webpage`,
    name: "Gas Turbine and Industrial Spare Parts Sourcing",
    url: site.domain,
    description: site.description,
    speakable: { "@type": "SpeakableSpecification", cssSelector: [".hero-lede", ".section-heading h2"] },
  };
  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to request an industrial spare-parts quote",
    step: homeContent.howToSteps.map((step, index) => ({ "@type": "HowToStep", position: index + 1, name: step.name, text: step.text })),
  };

  return (
    <>
      <JsonLd data={pageSchema} />
      <JsonLd data={howToSchema} />

      {/* 1. Hero Section */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="hero-identity">
              <div className="eyebrow">Gas turbine and industrial spare-parts sourcing</div>
              <span className="hero-signal"><span className="hero-signal-dot" aria-hidden="true" /> OEM · NSN · CAGE references</span>
            </div>
            <h1>Industrial spare parts, sourced around your <span className="hero-title-accent">exact requirement</span></h1>
            <p className="hero-lede">
              Find turbine and industrial components by OEM part number, manufacturer or equipment reference.
              Send your requirement to the TurboIron team for a quote.
            </p>
            <div className="hero-search-label">Search by part number, NSN, CAGE, brand or description</div>
            <GlobalSearch />
            <div className="hero-actions">
              <Link href="/parts" className="button button-secondary">
                Browse parts <Icon name="arrow-right" size={16} />
              </Link>
              <QuoteButton label="Request a quote" />
            </div>
            <div className="hero-note">
              <Icon name="shield-check" size={17} />
              Part fitment, condition and commercial details are confirmed by quote.
            </div>
            <div className="hero-trust-row" aria-label="Sourcing capabilities">
              <span><Icon name="search" size={14} /> Part-number &amp; NSN search</span>
              <span><Icon name="clipboard" size={14} /> Multi-OEM RFQ support</span>
              <span><Icon name="shield-check" size={14} /> Quote-confirmed terms</span>
            </div>
            <div className="hero-quick-links" aria-label="Explore the catalogue">
              <span className="hero-quick-label">Explore</span>
              <Link href="/categories">Categories</Link>
              <Link href="/brands">Brands</Link>
              <Link href="/platforms">Platforms</Link>
              <Link href="/blog">Guides</Link>
            </div>
          </div>

          <div className="hero-visual" aria-label="Technical turbine cross-section illustration">
            <span className="hero-visual-ring" aria-hidden="true" />
            <span className="hero-visual-ring hero-visual-ring-outer" aria-hidden="true" />
            <span className="hero-visual-beam" aria-hidden="true" />
            <div className="hero-visual-grid" />
            <div className="hero-visual-chip" aria-hidden="true">
              <span className="hero-visual-chip-dot" />
              <span>
                <strong>Assembly overview</strong>
                <small>Illustrative technical drawing</small>
              </span>
            </div>
            <span className="hero-drawing-label top">Gas turbine assembly</span>
            <span className="hero-drawing-index">TI / 001</span>
            <svg className="turbine-diagram" viewBox="0 0 620 420" role="img" aria-label="Illustrative gas turbine rotor and blade stages">
              <defs>
                <linearGradient id="metal" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#edf1f2" />
                  <stop offset=".55" stopColor="#aeb9c2" />
                  <stop offset="1" stopColor="#6f7f8c" />
                </linearGradient>
                <linearGradient id="metalDark" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#8f9ba6" />
                  <stop offset="1" stopColor="#435465" />
                </linearGradient>
              </defs>
              <g fill="none" stroke="#8b9aa8" strokeWidth="1" opacity=".42">
                <path d="M36 210H584M310 34V386" strokeDasharray="5 8" />
                <circle cx="310" cy="210" r="148" />
                <circle cx="310" cy="210" r="104" />
                <circle cx="310" cy="210" r="64" />
              </g>
              <g transform="translate(310 210)">
                <path d="M-244 -25H244V25H-244Z" fill="url(#metalDark)" stroke="#e1e7ea" strokeWidth="2" />
                <path d="M-208 -45H208L224 -25H-224ZM-224 25H224L208 45H-208Z" fill="#536475" stroke="#aeb9c2" strokeWidth="1.4" />
                <g className="hero-rotor-spin">
                  {Array.from({ length: 14 }, (_, i) => (
                    <g key={i} transform={`rotate(${(i * 360) / 14})`}>
                      <path d="M-12 -62C-32 -92 -40 -126 -28 -153L-7 -168L5 -93L15 -61Z" fill="url(#metal)" stroke="#f2f4f5" strokeWidth="1.2" />
                      <path d="M-9 -64C-18 -95 -15 -120 -5 -140" stroke="#5f7080" strokeWidth="1.2" />
                    </g>
                  ))}
                  <circle r="39" fill="#1c3044" stroke="#e1e7ea" strokeWidth="3" />
                  <circle r="15" fill="url(#metal)" stroke="#f6f7f7" strokeWidth="1.4" />
                  <circle r="4" fill="#24384c" />
                  <g fill="#bfc8ce" stroke="#eef1f2" strokeWidth="1">
                    {Array.from({ length: 10 }, (_, i) => (
                      <path key={i} d="M-5 -43L-9 -88L7 -100L8 -45Z" transform={`rotate(${i * 36})`} />
                    ))}
                  </g>
                </g>
              </g>
              <g fill="none" stroke="#7399c5" strokeWidth="1.4">
                <path d="M90 84H166L205 125" />
                <path d="M450 84H388L365 125" />
                <path d="M100 338H194L228 290" />
              </g>
              <g fill="#a9c4e3" fontFamily="monospace" fontSize="11" letterSpacing="1.3">
                <text x="32" y="72">ROTOR STAGE</text>
                <text x="450" y="72">BLADE ROW</text>
                <text x="32" y="358">SHAFT / HUB</text>
              </g>
              <g fill="#dfe5e9" fontFamily="monospace" fontSize="9">
                <text x="465" y="374">ILLUSTRATIVE</text>
              </g>
            </svg>
            <span className="hero-drawing-label bottom">Gas turbine component overview</span>
          </div>
        </div>
      </section>

      {/* 2. Moving Brand Marquee with Crisp Monogram Brand Badges */}
      <section className="brand-marquee-section" aria-labelledby="brand-marquee-heading">
        <div className="container">
          <div className="brand-marquee-heading-row">
            <div className="brand-marquee-heading-copy">
              <h2 id="brand-marquee-heading">Manufacturer references</h2>
              <p className="brand-marquee-sub">OEM and industrial manufacturers across turbine, control and plant equipment.</p>
            </div>
            <Link className="text-link" href="/brands">
              Explore brands <Icon name="arrow-right" size={15} />
            </Link>
          </div>
          <div className="brand-marquee" aria-label="Manufacturers represented by TurboIron">
            <div className="brand-marquee-track">
              {[...brands, ...brands].map((brand, index) => (
                <Link
                  className="brand-marquee-tile ti-brand-logo-tile"
                  href={`/brands/${brand.slug}`}
                  key={`${brand.slug}-${index}`}
                  tabIndex={index >= brands.length ? -1 : 0}
                  aria-hidden={index >= brands.length ? true : undefined}
                >
                  <BrandMark name={brand.name} logo={brand.logo} size={36} className="brand-marquee-logo" />
                  <span className="brand-marquee-meta">
                    <strong>{brand.name}</strong>
                    <small>{brand.group || "OEM Reference"}</small>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Value Proposition Cards */}
      <section className="home-value-section">
        <div className="container home-value-grid">
          {homeContent.valueCards.map((item) => (
            <article className="home-value-card ti-value-card" key={item.title}>
              <CardEmblem name={item.icon} size={46} className="home-value-icon" />
              <div>
                <h2>{item.title}</h2>
                <p>{item.body}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4. About TurboIron Section (New on Home Page) */}
      <section className="section ti-about-section" aria-labelledby="home-about-heading">
        <div className="container ti-about-grid">
          <div className="ti-about-copy">
            <span className="eyebrow">About TurboIron</span>
            <h2 id="home-about-heading">Part-number-led sourcing built for critical equipment</h2>
            <p>
              TurboIron supports industrial buyers and maintenance teams with quote-based sourcing enquiries
              for gas turbine and industrial equipment components. Share OEM identifiers, manufacturer details,
              and equipment context to receive confirmed part-specific commercial terms.
            </p>
            <div className="ti-about-actions">
              <Link href="/about" className="button button-primary">
                More about us <Icon name="arrow-right" size={16} />
              </Link>
              <Link href="/services" className="button button-secondary">
                Sourcing support
              </Link>
            </div>
          </div>
          <div className="ti-about-cards">
            <article className="ti-about-card">
              <Icon name="scan-search" size={22} />
              <h3>Multi-OEM References</h3>
              <p>Cross-reference turbine and plant components across OEM part numbers, NSNs, and CAGE codes.</p>
            </article>
            <article className="ti-about-card">
              <Icon name="shield-check" size={22} />
              <h3>Quote-Confirmed Fitment</h3>
              <p>Condition, availability, documentation, and lead times are confirmed directly inside each quotation.</p>
            </article>
            <article className="ti-about-card">
              <Icon name="globe" size={22} />
              <h3>Global Sourcing Desk</h3>
              <p>Coordinated from Houston to support power, oil &amp; gas, marine, and industrial facilities worldwide.</p>
            </article>
            <article className="ti-about-card">
              <Icon name="clipboard" size={22} />
              <h3>Consolidated RFQs</h3>
              <p>Submit single-item enquiries or multi-manufacturer outage lists through one structured workflow.</p>
            </article>
          </div>
        </div>
      </section>

      {/* 5. Component Categories */}
      <section className="section container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Browse components</span>
            <h2>Parts for industrial equipment and turbine systems</h2>
            <p>Explore component groups, then narrow your search by manufacturer or equipment reference.</p>
          </div>
          <Link className="text-link" href="/categories">
            Browse categories <Icon name="arrow-right" size={15} />
          </Link>
        </div>
        <div className="category-grid">
          {primaryCategories.map((category) => (
            <Link className="category-card ti-category-card" href={`/categories/${category.slug}`} key={category.slug}>
              <CardEmblem name={category.icon ?? "package"} size={48} className="category-card-icon" />
              <div className="category-card-main">
                <strong>{category.name}</strong>
                <span>{category.description}</span>
              </div>
              <div className="category-card-foot">
                <span>Explore components</span>
                <Icon name="arrow-up-right" size={17} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. Industry Applications */}
      <section className="section section-muted home-sectors-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Industry Applications</span>
              <h2>Supporting critical rotating equipment across sectors</h2>
              <p>From utility power generation to offshore compression, TurboIron aligns part sourcing with your operating environment.</p>
            </div>
            <Link className="text-link" href="/directory">
              Explore directory <Icon name="arrow-right" size={15} />
            </Link>
          </div>
          <div className="sector-grid">
            {INDUSTRY_SECTORS.map((sector) => (
              <Link href={sector.href} className="sector-card" key={sector.title}>
                <div className="sector-card-head">
                  <CardEmblem name={sector.icon} size={42} />
                  <span className="sector-tag">{sector.tag}</span>
                </div>
                <h3>{sector.title}</h3>
                <p>{sector.body}</p>
                <span className="sector-card-link">
                  View references <Icon name="arrow-up-right" size={15} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Sourcing Support / Services */}
      <section className="section container home-sourcing-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Sourcing support</span>
            <h2>Industrial spare parts for critical equipment</h2>
            <p>
              TurboIron helps procurement and maintenance teams identify the components they need, bring the right
              equipment context into the enquiry, and review supply details through a clear quotation process.
            </p>
          </div>
          <Link className="text-link" href="/services">
            Explore sourcing support <Icon name="arrow-right" size={15} />
          </Link>
        </div>
        <div className="service-grid home-sourcing-grid">
          {services.map((service) => (
            <article className="service-card ti-service-card" key={service.title}>
              <CardEmblem name={service.icon} size={48} />
              <h3>{service.title}</h3>
              <p>{service.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 8. How It Works (Dark Contrast Band) */}
      <section className="section section-dark">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">How it works</span>
              <h2>A clear route from part reference to quotation</h2>
              <p>Share the component and equipment context. Review the confirmed details in the quotation before proceeding.</p>
            </div>
          </div>
          <div className="process-grid">
            {homeContent.processSteps.map((step) => (
              <div className="process-step" key={step.n}>
                <span>{step.n}</span>
                <CardEmblem name={step.icon} size={48} />
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Manufacturers Directory */}
      <section className="section container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Manufacturers</span>
            <h2>Find components by manufacturer</h2>
            <p>Browse manufacturer references and open the related parts for a closer review.</p>
          </div>
          <Link className="text-link" href="/brands">
            All manufacturers <Icon name="arrow-right" size={15} />
          </Link>
        </div>
        <div className="brand-groups">
          {groups.map((group) => (
            <section className="brand-group" key={group.slug}>
              <div className="brand-group-heading">
                <h3>{group.name}</h3>
              </div>
              <div className="brand-wordmarks">
                {group.brands.map((brand) => (
                  <Link href={`/brands/${brand.slug}`} key={brand.slug}>
                    <span className="brand-wordmark-name">
                      <BrandMark name={brand.name} logo={brand.logo} size={26} className="brand-wordmark-logo" />
                      <strong>{brand.name}</strong>
                    </span>
                    <Icon name="arrow-up-right" size={15} />
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>

      {/* 10. Why TurboIron */}
      <section className="section section-muted">
        <div className="container why-grid">
          <div className="why-copy">
            <span className="eyebrow">Why TurboIron</span>
            <h2>Built around the details that matter in industrial procurement</h2>
            <p>
              Clear part references, equipment context and a focused quotation process help maintenance
              and procurement teams communicate what they need.
            </p>
          </div>
          <div className="why-list">
            {homeContent.benefits.map((benefit) => (
              <article className="why-item" key={benefit.title}>
                <CardEmblem name={benefit.icon} size={44} className="why-item-icon" />
                <div>
                  <h3>{benefit.title}</h3>
                  <p>{benefit.body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Procurement Resources / Guides */}
      <section className="section section-muted">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Procurement resources</span>
              <h2>Guides for part identification and sourcing</h2>
              <p>Practical reference material for turbine spare-parts enquiries and industrial procurement.</p>
            </div>
            <Link className="text-link" href="/blog">
              All guides <Icon name="arrow-right" size={15} />
            </Link>
          </div>
          <div className="guide-grid">
            {featuredGuides.map((guide, index) => (
              <Link className="guide-card ti-guide-card" href={`/blog/${guide.slug}`} key={guide.slug}>
                <div className="guide-card-top">
                  <span className="guide-card-mark">
                    <CardEmblem name="file-text" size={38} />
                    <span className="mono-text">Guide {String(index + 1).padStart(2, "0")}</span>
                  </span>
                  <Icon name="arrow-up-right" size={17} />
                </div>
                <h3>{guide.title}</h3>
                <p>{guide.excerpt}</p>
                <span className="guide-status">Procurement guide</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 12. FAQs */}
      <section className="section container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">FAQs</span>
            <h2>Questions from industrial buyers</h2>
            <p>Helpful information about part references, quotations and sourcing requests.</p>
          </div>
          <Link className="text-link" href="/faq">
            All FAQs <Icon name="arrow-right" size={15} />
          </Link>
        </div>
        <FaqAccordion items={faqs} idPrefix="home-faq" />
      </section>

      {/* 13. Redesigned Contact Section (Light Split Card + Sleek Form) */}
      <section className="section ti-contact-v3" id="get-in-touch">
        <div className="container">
          <div className="ti-contact-v3-head">
            <span className="eyebrow">Contact TurboIron</span>
            <h2>Tell us what your equipment needs</h2>
            <p>
              Send a part number, equipment model, or multi-OEM component list to start a sourcing conversation with our desk.
            </p>
          </div>

          <div className="ti-contact-v3-channels">
            <a className="ti-channel-card" href={`mailto:${site.contact.salesEmail}`}>
              <span className="ti-channel-icon ti-channel-blue"><Icon name="mail" size={20} /></span>
              <div>
                <small>Sales Enquiries</small>
                <strong>{site.contact.salesEmail}</strong>
              </div>
              <Icon name="arrow-up-right" size={16} className="ti-channel-arrow" />
            </a>

            <a className="ti-channel-card" href={`tel:${site.contact.phone.replace(/[^+0-9]/g, "")}`}>
              <span className="ti-channel-icon ti-channel-green"><Icon name="phone" size={20} /></span>
              <div>
                <small>Phone / WhatsApp</small>
                <strong>{site.contact.phone}</strong>
              </div>
              <Icon name="arrow-up-right" size={16} className="ti-channel-arrow" />
            </a>

            <div className="ti-channel-card">
              <span className="ti-channel-icon ti-channel-slate"><Icon name="map-pin" size={20} /></span>
              <div>
                <small>Houston Sales Office</small>
                <strong>{site.contact.address}</strong>
              </div>
            </div>
          </div>

          <div className="ti-contact-v3-form-wrap">
            <div className="ti-contact-v3-form-side">
              <span className="designer-form-badge">Direct Sourcing Desk</span>
              <h3>Send an enquiry</h3>
              <p>
                Share your OEM part number, equipment model, or bill of materials. Our team reviews every enquiry directly and responds with availability, condition, and lead times.
              </p>
              <ul className="ti-contact-v3-points">
                <li><Icon name="check-circle" size={16} /><span>Single-part or multi-OEM enquiries welcome</span></li>
                <li><Icon name="check-circle" size={16} /><span>Part fitment &amp; documentation confirmed by quote</span></li>
                <li><Icon name="check-circle" size={16} /><span>Coordinated directly from our Houston desk</span></li>
              </ul>
            </div>
            <div className="ti-contact-v3-form-body">
              <GetInTouchForm />
            </div>
          </div>
        </div>
      </section>

      {/* 14. Bottom RFQ CTA Band */}
      <section className="section container home-cta-band-wrap">
        <div className="home-cta-band">
          <div>
            <span className="eyebrow">Direct Quotation Desk · RFQ</span>
            <h2>Have a multi-OEM bill of materials or urgent outage list?</h2>
            <p>Submit your part numbers, NSNs, or equipment references once and receive consolidated commercial details.</p>
          </div>
          <div className="home-cta-band-actions">
            <QuoteButton label="Request a quote" />
            <Link href="/parts" className="button button-secondary">
              Browse catalogue <Icon name="arrow-right" size={16} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
