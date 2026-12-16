"use client";
import type { SearchPart } from "@/types";
import { PartCard } from "@/components/catalog/PartCard";
import { Icon } from "@/components/ui/Icon";
import { CardEmblem } from "@/components/ui/CardEmblem";
import { useQuote } from "@/components/enquiry/QuoteProvider";

export function PartGrid({ parts, emptyQuery = "" }: { parts: SearchPart[]; emptyQuery?: string }) {
  if (!parts.length) return <EmptyParts query={emptyQuery} />;
  return <div className="part-grid">{parts.map((part, index) => <PartCard key={part.id} part={part} index={index} />)}</div>;
}

function EmptyParts({ query }: { query: string }) {
  const { openQuote } = useQuote();
  const cleanQuery = query.trim();
  if (cleanQuery) {
    return (
      <div className="part-grid">
        <article className="part-card is-visible">
          <div className="part-card-topline">
            <span className="part-category">Direct Sourcing</span>
            <span className="status-label"><span className="status-dot" />Quote-based sourcing</span>
          </div>
          <div className="part-image" onClick={() => openQuote({ entityId: cleanQuery })} style={{ cursor: "pointer" }}>
            <CardEmblem name="package" size={72} className="part-card-emblem" />
            <span className="image-arrow"><Icon name="arrow-up-right" size={18} /></span>
          </div>
          <div className="part-card-content">
            <div className="part-number mono-text">{cleanQuery}</div>
            <h3>{cleanQuery}</h3>
            <div className="part-card-meta">
              <span>OEM &amp; Certified Aftermarket</span>
            </div>
          </div>
          <div className="part-card-actions">
            <button type="button" className="button button-primary button-small" onClick={() => openQuote({ entityId: cleanQuery })}>
              Request Quote<Icon name="arrow-right" size={15} />
            </button>
          </div>
        </article>
      </div>
    );
  }
  return (
    <div className="empty-state">
      <span className="empty-icon"><Icon name="file-search" size={26} /></span>
      <h2>No parts match these filters</h2>
      <p>Clear the filters or send the reference directly to our quote desk for review.</p>
      <div className="empty-actions">
        <a className="button button-secondary" href="/parts">Clear all</a>
        <RequestThisPart query={cleanQuery} />
      </div>
    </div>
  );
}

function RequestThisPart({ query }: { query: string }) {
  // Kept as a tiny client surface so the same quote modal can be opened from an empty state.
  const { openQuote } = useQuote();
  return <button className="button button-primary" type="button" onClick={() => openQuote({ entityId: query })}>Request this part<Icon name="arrow-right" size={16} /></button>;
}
