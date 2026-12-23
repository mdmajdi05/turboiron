import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { getFAQs, getGuides, getSiteConfig } from "@/lib/data";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import { JsonLd } from "@/components/seo/JsonLd";
import { createPageMetadata } from "@/lib/seo";
import { QuoteButton } from "@/components/enquiry/QuoteButton";
import { CardEmblem } from "@/components/ui/CardEmblem";

type GuideBlock =
  | { type: "h2" | "h3"; text: string; id: string }
  | { type: "p"; text: string }
  | { type: "ul" | "ol"; items: string[] };

function slugifyHeading(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "section";
}

function parseGuideContent(content: string): GuideBlock[] {
  const chunks = content.replace(/\r/g, "").split(/\n\s*\n/).map((chunk) => chunk.trim()).filter(Boolean);
  let headingIndex = 0;
  const blocks: GuideBlock[] = [];

  for (const chunk of chunks) {
    const lines = chunk.split("\n").map((line) => line.trim()).filter(Boolean);
    if (!lines.length) continue;

    const firstHeading = lines[0].match(/^(#{2,3})\s+(.+)$/);
    let bodyLines = lines;
    if (firstHeading) {
      headingIndex += 1;
      blocks.push({
        type: firstHeading[1].length === 2 ? "h2" : "h3",
        text: firstHeading[2].trim(),
        id: `section-${headingIndex}-${slugifyHeading(firstHeading[2])}`,
      });
      bodyLines = lines.slice(1);
    }

    if (!bodyLines.length) continue;
    if (bodyLines.every((line) => /^[-*]\s+/.test(line))) {
      blocks.push({ type: "ul", items: bodyLines.map((line) => line.replace(/^[-*]\s+/, "")) });
    } else if (bodyLines.every((line) => /^\d+[.)]\s+/.test(line))) {
      blocks.push({ type: "ol", items: bodyLines.map((line) => line.replace(/^\d+[.)]\s+/, "")) });
    } else {
      blocks.push({ type: "p", text: bodyLines.join(" ") });
    }
  }

  return blocks;
}

function getReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.ceil(words / 210));
}

function GuideContent({ blocks }: { blocks: GuideBlock[] }) {
  return (
    <div className="bd3-prose">
      {blocks.map((block, index) => {
        if (block.type === "h2") return <h2 id={block.id} key={`${block.id}-${index}`}>{block.text}</h2>;
        if (block.type === "h3") return <h3 id={block.id} key={`${block.id}-${index}`}>{block.text}</h3>;
        if (block.type === "ul") return <ul key={`list-${index}`}>{block.items.map((item, itemIndex) => <li key={`${index}-${itemIndex}`}>{item}</li>)}</ul>;
        if (block.type === "ol") return <ol key={`list-${index}`}>{block.items.map((item, itemIndex) => <li key={`${index}-${itemIndex}`}>{item}</li>)}</ol>;
        if (block.type === "p") return <p key={`paragraph-${index}`}>{block.text}</p>;
        return null;
      })}
    </div>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const guide = (await getGuides()).find((item) => item.slug === slug);
  return guide
    ? createPageMetadata({ title: guide.title, description: guide.excerpt, path: `/blog/${slug}`, openGraphType: "article" })
    : { title: "Guide not found", robots: { index: false, follow: false, nocache: true, nosnippet: true } };
}

export default async function GuideDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const allGuides = await getGuides();
  const guide = allGuides.find((item) => item.slug === slug);
  if (!guide) notFound();

  const [faqs, site] = await Promise.all([
    getFAQs("guide", { guideTitle: guide.title }),
    getSiteConfig(),
  ]);
  const blocks = parseGuideContent(guide.content);
  const headings = blocks.filter((block): block is { type: "h2"; text: string; id: string } => block.type === "h2");
  const readingTime = getReadingTime(guide.content);
  const shareUrl = `${site.domain}/blog/${guide.slug}`;
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(guide.title);

  const relatedGuides = allGuides
    .filter((item) => item.slug !== guide.slug)
    .map((item) => {
      const toWords = (value: string) => value.toLowerCase().match(/[a-z0-9]+/g) ?? [];
      const stopWords = new Set(["about", "after", "also", "and", "are", "for", "from", "how", "into", "that", "the", "their", "this", "with", "your", "when", "what", "which", "should", "guide", "industrial", "parts"]);
      const currentTerms = new Set(toWords(`${guide.title} ${guide.excerpt}`).filter((word) => word.length > 3 && !stopWords.has(word)));
      const candidateTerms = new Set(toWords(`${item.title} ${item.excerpt}`).filter((word) => word.length > 3 && !stopWords.has(word)));
      const sharedTerms = [...currentTerms].filter((word) => candidateTerms.has(word)).length;
      const sameCategory = item.category === guide.category ? 2 : 0;
      return { item, score: sameCategory + sharedTerms };
    })
    .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title))
    .slice(0, 3)
    .map(({ item }) => item);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: guide.title,
    description: guide.excerpt,
    url: shareUrl,
    publisher: { "@type": "Organization", name: "TurboIron", url: site.domain },
    mainEntityOfPage: shareUrl,
    ...(guide.publishedAt && !Number.isNaN(Date.parse(guide.publishedAt)) ? { datePublished: guide.publishedAt } : {}),
  };
  const howToSchema = guide.howToSteps?.length
    ? {
        "@context": "https://schema.org",
        "@type": "HowTo",
        name: `How to prepare a quote request: ${guide.title}`,
        step: guide.howToSteps.map((step, index) => ({ "@type": "HowToStep", position: index + 1, name: step.name, text: step.text })),
      }
    : null;
  const quickAnswer = `For ${guide.title.toLowerCase()}, buyers should share the complete part number or NSN/CAGE reference with the equipment model, frame, stage or position and any relevant drawing revision. Include quantity, requested condition, documentation and destination in the RFQ. Part identity, fitment, availability and commercial terms are confirmed by quote.`;

  return (
    <div className="bd3-shell">
      <div className="container bd3-container">
        <JsonLd data={articleSchema} />
        {howToSchema && <JsonLd data={howToSchema} />}

        <div className="bd3-topbar">
          <Link href="/blog" className="bd3-back-link">
            <Icon name="arrow-right" size={14} className="bd3-back-icon" /> Back to Blog
          </Link>
          <Breadcrumbs siteDomain={site.domain} items={[{ label: "Home", href: "/" }, { label: "Blog", href: "/blog" }, { label: guide.title }]} />
        </div>

        <header className="bd3-hero">
          <div className="bd3-hero-copy">
            <span className="bd3-cat-pill">{guide.category}</span>
            <h1>{guide.title}</h1>
            <div className="bd3-meta">
              <span><Icon name="building-2" size={14} /> TurboIron Technical Team</span>
              <span>
                <Icon name="clock" size={14} />
                {guide.publishedAt && !Number.isNaN(Date.parse(guide.publishedAt))
                  ? `${guide.publishedAt} · ${readingTime} min read`
                  : `${readingTime} min read`}
              </span>
              <span><Icon name="book-open" size={14} /> Procurement reference</span>
            </div>
          </div>
          <div className="bd3-hero-art" aria-hidden="true">
            <span className="bd3-hero-orbit" />
            <div className="bd3-hero-art-top">
              <span>TECHNICAL BRIEFING</span>
              <span>{readingTime} MIN READ</span>
            </div>
            <div className="bd3-hero-emblem"><CardEmblem name="file-text" size={72} /></div>
            <div className="bd3-hero-art-bottom">
              <span>{guide.category}</span>
              <span>TI / GUIDE</span>
            </div>
          </div>
        </header>

        <div className="bd3-grid">
          {/* Left Sticky Share Rail */}
          <aside className="bd3-share-rail" aria-label="Share this guide">
            <a
              href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bd3-share-btn"
              aria-label="Share on X"
              title="Share on X"
            >
              𝕏
            </a>
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bd3-share-btn"
              aria-label="Share on LinkedIn"
              title="Share on LinkedIn"
            >
              in
            </a>
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bd3-share-btn"
              aria-label="Share on Facebook"
              title="Share on Facebook"
            >
              f
            </a>
            <a
              href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bd3-share-btn"
              aria-label="Share on WhatsApp"
              title="Share on WhatsApp"
            >
              <Icon name="message-circle" size={16} />
            </a>
            <a
              href={`mailto:?subject=${encodedTitle}&body=${encodedUrl}`}
              className="bd3-share-btn"
              aria-label="Share via Email"
              title="Share via Email"
            >
              <Icon name="mail" size={15} />
            </a>
          </aside>

          {/* Center Editorial Article */}
          <article className="bd3-article">
            <section className="bd3-quick-answer">
              <h2>{guide.title} at a Glance: Quick Answer</h2>
              <p>{quickAnswer}</p>
              <p>{guide.excerpt}</p>
            </section>

            {headings.length > 0 && (
              <nav className="bd3-toc" aria-label="Contents">
                <h2>In this guide:</h2>
                <ul>
                  {headings.map((heading) => (
                    <li key={heading.id}>
                      <a href={`#${heading.id}`}>– {heading.text}</a>
                    </li>
                  ))}
                  <li><a href="#guide-faqs">– FAQs</a></li>
                </ul>
              </nav>
            )}

            {guide.howToSteps?.length ? (
              <section className="bd3-howto">
                <h2>How to prepare your quote request</h2>
                <ol>
                  {guide.howToSteps.map((step) => (
                    <li key={step.name}>
                      <strong>{step.name}:</strong> {step.text}
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}

            <GuideContent blocks={blocks} />

            <p className="bd3-note">
              <Icon name="info" size={16} />
              <span>This guide is procurement reference material, not a replacement for OEM documentation, approved engineering instructions or equipment-specific review.</span>
            </p>

            <section className="bd3-faq-wrap" id="guide-faqs">
              <h2>FAQs</h2>
              <FaqAccordion items={faqs} idPrefix="guide-faq" />
            </section>
          </article>

          {/* Right Sticky Sidebar */}
          <aside className="bd3-sidebar">
            <div className="bd3-card bd3-cta-card">
              <h3>Request a Sourcing Quote</h3>
              <p>Share part numbers, equipment model, and quantity for quote-specific availability and lead times.</p>
              <QuoteButton label="Send Enquiry" />
              <Link href="/contact" className="bd3-card-sublink">
                <Icon name="mail" size={14} /> Open full contact form
              </Link>
            </div>

            <div className="bd3-side-group">
              <span className="bd3-side-label">Related Catalogue</span>
              <div className="bd3-product-card">
                <div className="bd3-product-top">
                  <CardEmblem name="turbine" size={38} />
                  <strong>Industrial &amp; Gas Turbine Parts</strong>
                </div>
                <div className="bd3-product-links">
                  <Link href="/parts">View Parts →</Link>
                  <Link href="/brands">Browse OEMs →</Link>
                </div>
              </div>
            </div>

            <div className="bd3-card bd3-soft-card">
              <h3>Stay ahead on sourcing</h3>
              <p>Browse our full library of turbine identification and RFQ preparation guides.</p>
              <Link href="/blog" className="bd3-blue-btn">
                <Icon name="book-open" size={15} /> All Guides
              </Link>
            </div>

            <Link href="/contact" className="bd3-help-card">
              <strong>Need help choosing?</strong>
              <span>Talk with our Houston sourcing desk.</span>
            </Link>
          </aside>
        </div>

        {relatedGuides.length > 0 && (
          <section className="bd3-more" aria-labelledby="related-guides-heading">
            <div className="bd3-more-head">
              <span className="eyebrow">Continue reading</span>
              <h2 id="related-guides-heading">Related technical guides</h2>
            </div>
            <div className="bd3-more-grid">
              {relatedGuides.map((item, index) => (
                <Link href={`/blog/${item.slug}`} className="bd3-more-card" key={item.slug}>
                  <div className="bd3-more-art" aria-hidden="true">
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <CardEmblem name="file-text" size={40} />
                  </div>
                  <span className="blog-cat-badge">{item.category}</span>
                  <h3>{item.title}</h3>
                  <p>{item.excerpt}</p>
                  <div className="bd3-more-foot">
                    <span>{getReadingTime(item.content)} min read</span>
                    <span className="blog-guide-link">Read guide <Icon name="arrow-right" size={14} /></span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
