import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { GetInTouchForm } from "@/components/contact/GetInTouchForm";
import { Icon } from "@/components/ui/Icon";
import { getSiteConfig, getFAQs } from "@/lib/data";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import { QuoteButton } from "@/components/enquiry/QuoteButton";

export const metadata: Metadata = createPageMetadata({
  title: "Contact TurboIron",
  description: "Contact TurboIron sales about gas turbine and industrial spare parts, part references and sourcing requirements.",
  path: "/contact",
});

export default async function ContactPage() {
  const [faqs, site] = await Promise.all([getFAQs("static"), getSiteConfig()]);
  const contactSchema = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "@id": `${site.domain}/contact#webpage`,
    name: "Contact TurboIron",
    url: `${site.domain}/contact`,
    mainEntity: {
      "@type": "Organization",
      name: site.name,
      url: site.domain,
      email: site.contact.generalEmail,
      telephone: site.contact.phone,
      address: { "@type": "PostalAddress", ...site.contact.postalAddress },
      contactPoint: [
        { "@type": "ContactPoint", contactType: "sales", email: site.contact.salesEmail, telephone: site.contact.phone },
        { "@type": "ContactPoint", contactType: "general inquiries", email: site.contact.generalEmail },
      ],
    },
  };

  return (
    <div className="page-shell contact-page-shell">
      <div className="container">
        <JsonLd data={contactSchema} />
        <Breadcrumbs siteDomain={site.domain} items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />

        <header className="contact-v2-hero">
          <div className="contact-v2-hero-copy">
            <span className="eyebrow">Contact TurboIron</span>
            <h1>Let’s discuss your sourcing requirement</h1>
            <p>Send a part number, equipment reference or bill of materials. Share the details you have, and our team will review your enquiry promptly.</p>
          </div>
          <div className="contact-v2-hero-action">
            <QuoteButton label="Request a quote" />
          </div>
        </header>

        <section className="contact-v2-cards" aria-label="Direct contact channels">
          <a className="contact-v2-card" href={`mailto:${site.contact.salesEmail}`}>
            <span className="contact-v2-icon"><Icon name="mail" size={20} /></span>
            <div>
              <small>Sales enquiries</small>
              <strong>{site.contact.salesEmail}</strong>
            </div>
          </a>
          <a className="contact-v2-card" href={`mailto:${site.contact.generalEmail}`}>
            <span className="contact-v2-icon"><Icon name="mail" size={20} /></span>
            <div>
              <small>General enquiries</small>
              <strong>{site.contact.generalEmail}</strong>
            </div>
          </a>
          <a className="contact-v2-card" href={`tel:${site.contact.phone.replace(/[^+0-9]/g, "")}`}>
            <span className="contact-v2-icon"><Icon name="phone" size={20} /></span>
            <div>
              <small>Call TurboIron</small>
              <strong>{site.contact.phone}</strong>
            </div>
          </a>
          <a className="contact-v2-card" href={site.contact.whatsappUrl} target="_blank" rel="noopener noreferrer">
            <span className="contact-v2-icon"><Icon name="message-circle" size={20} /></span>
            <div>
              <small>WhatsApp</small>
              <strong>Message our team</strong>
            </div>
          </a>
        </section>

        <div className="contact-v2-main">
          <section className="contact-v2-form-card" aria-labelledby="contact-form-title">
            <header className="contact-v2-form-head">
              <span className="eyebrow">Send an enquiry</span>
              <h2 id="contact-form-title">How can we help?</h2>
              <p>Complete the form below and include the details relevant to your requirement. Fields marked * are required.</p>
            </header>
            <GetInTouchForm />
          </section>

          <aside className="contact-v2-sidebar">
            <div className="contact-v2-sidebox">
              <div className="contact-v2-sidehead">
                <span className="contact-v2-icon"><Icon name="map-pin" size={19} /></span>
                <div>
                  <small>Office Location</small>
                  <h3>Houston Sales Office</h3>
                </div>
              </div>
              <address className="contact-v2-address">{site.contact.address}</address>
              <p className="contact-v2-note">Serving power generation, oil &amp; gas, and industrial plant operators worldwide.</p>
            </div>

            <div className="contact-v2-sidebox contact-v2-checklist">
              <div className="contact-v2-sidehead">
                <span className="contact-v2-icon"><Icon name="clipboard" size={19} /></span>
                <div>
                  <small>Faster Quotes</small>
                  <h3>Helpful details to include</h3>
                </div>
              </div>
              <ul>
                <li><Icon name="check-circle" size={16} /><span>OEM part number and manufacturer</span></li>
                <li><Icon name="check-circle" size={16} /><span>Equipment model, frame, stage or position</span></li>
                <li><Icon name="check-circle" size={16} /><span>Quantity and requested condition</span></li>
                <li><Icon name="check-circle" size={16} /><span>Drawing number or revision, if available</span></li>
              </ul>
            </div>
          </aside>
        </div>

        <section className="section contact-faq-section">
          <div className="section-heading">
            <div><span className="eyebrow">Before you contact us</span><h2>Contact and quotation FAQs</h2><p>Answers to common questions about product enquiries and quotation requests.</p></div>
          </div>
          <FaqAccordion items={faqs} idPrefix="contact-faq" />
        </section>
      </div>
    </div>
  );
}
