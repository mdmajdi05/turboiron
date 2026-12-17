import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { getFAQs, getGuides, getSiteConfig } from "@/lib/data";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import { QuickAnswerBox } from "@/components/seo/QuickAnswerBox";
import { JsonLd } from "@/components/seo/JsonLd";
import { createPageMetadata } from "@/lib/seo";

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
    <div className="guide-prose">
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
    url: `${site.domain}/blog/${guide.slug}`,
    publisher: { "@type": "Organization", name: "TurboIron", url: site.domain },
    mainEntityOfPage: `${site.domain}/blog/${guide.slug}`,
    ...(guide.publishedAt && !Number.isNaN(Date.parse(guide.publishedAt)) ? { datePublished: guide.publishedAt } : {}),
  };
  const howToSchema = guide.howToSteps?.length
    ? {
        "@context": "https://schema.org",
        "@type": "HowTo",
        name: `How to prepare an RFQ: ${guide.title}`,
        step: guide.howToSteps.map((step, index) => ({ "@type": "HowToStep", position: index + 1, name: step.name, text: step.text })),
      }
    : null;
  const quickAnswer = `For ${guide.title.toLowerCase()}, buyers should share the complete part number or NSN/CAGE reference with the equipment model, frame, stage or position and any relevant drawing revision. Include quantity, requested condition, documentation and destination in the RFQ. Part identity, fitment, availability and commercial terms are confirmed by quote.`;

  return (
    <div className="page-shell blog-detail-shell">
      <div className="container blog-detail-container">
        <JsonLd data={articleSchema} />
        {howToSchema && <JsonLd data={howToSchema} />}
        <div className="blog-detail-crumbs">
          <Breadcrumbs siteDomain={site.domain} items={[{ label: "Home", href: "/" }, { label: "Blog", href: "/blog" }, { label: guide.title }]} />
        </div>

        <header className="blog-post-hero">
          <div className="blog-post-hero-meta">
            <span className="blog-post-cat">{guide.category}</span>
            <span><Icon name="clock" size={14} /> {readingTime} min read</span>
            <span><Icon name="book-open" size={14} /> Practical reference</span>
          </div>
          <h1>{guide.title}</h1>
          <p className="blog-post-lede">{guide.excerpt}</p>
        </header>

        <div className="blog-post-layout">
          <article className="blog-post-main">
            <QuickAnswerBox title={`What should buyers know about ${guide.title.toLowerCase()}?`} text={quickAnswer} />

            {guide.howToSteps?.length ? (
              <section className="blog-post-howto">
                <span className="eyebrow">Practical sequence</span>
                <h2>How to prepare your quote request</h2>
                <ol>
                  {guide.howToSteps.map((step, index) => (
                    <li key={step.name}>
                      <span className="blog-post-step-num">{String(index + 1).padStart(2, "0")}</span>
                      <div><strong>{step.name}</strong> <p>{step.text}</p></div>
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}

            <div className="blog-post-prose">
              <GuideContent blocks={blocks} />
            </div>

            <p className="guide-reference-note"><Icon name="info" size={16} /> This guide is procurement reference material, not a replacement for OEM documentation, approved engineering instructions or equipment-specific review.</p>

            <div className="blog-post-cta">
              <div>
                <span className="eyebrow">Continue your enquiry</span>
                <h2>Ready to identify a component?</h2>
                <p>Browse the catalogue or share a part reference with the TurboIron team.</p>
              </div>
              <Link href="/parts" className="button button-primary">Browse parts <Icon name="arrow-right" size={16} /></Link>
            </div>
          </article>

          <aside className="blog-post-sidebar">
            {headings.length > 0 && (
              <nav className="blog-post-toc" aria-label="Contents">
                <div className="blog-post-toc-head"><Icon name="list-filter" size={15} /><span>In this guide</span></div>
                <ol>
                  {headings.map((heading) => (
                    <li key={heading.id}><a href={`#${heading.id}`}>{heading.text}</a></li>
                  ))}
                </ol>
              </nav>
            )}

            <div className="blog-post-sidecard">
              <span className="blog-post-sidecard-kicker">TurboIron Sourcing</span>
              <h3>Need a quote for these components?</h3>
              <p>Share OEM part numbers, equipment model and quantity to request quote-specific availability and lead-time details.</p>
              <Link href="/parts" className="blog-post-sidebtn">Search Parts Catalogue <Icon name="arrow-right" size={15} /></Link>
              <Link href="/contact" className="blog-post-sidelink">Contact Sales Team</Link>
            </div>
          </aside>
        </div>

        {relatedGuides.length > 0 && (
          <section className="section guide-related-section">
            <div className="section-heading">
              <div><span className="eyebrow">Related reading</span><h2>More procurement guides</h2><p>Continue with practical information for part identification and industrial sourcing enquiries.</p></div>
              <Link href="/blog" className="text-link">All guides <Icon name="arrow-right" size={15} /></Link>
            </div>
            <div className="guide-grid">
              {relatedGuides.map((item) => (
                <Link className="guide-card guide-related-card" href={`/blog/${item.slug}`} key={item.slug}>
                  <div className="guide-card-top"><span className="guide-card-mark"><span className="guide-card-category">{item.category}</span></span><Icon name="arrow-up-right" size={17} /></div>
                  <div className="guide-card-copy"><h3>{item.title}</h3><p>{item.excerpt}</p><span className="guide-status">Read guide <Icon name="arrow-right" size={14} /></span></div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="section guide-faq-section">
          <div className="section-heading"><div><span className="eyebrow">FAQs</span><h2>Questions about this guide</h2></div></div>
          <FaqAccordion items={faqs} idPrefix="guide-faq" />
        </section>
      </div>
    </div>
  );
}
