"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { CSSProperties } from "react";
import type { SearchPart } from "@/types";
import { useQuote } from "@/components/enquiry/QuoteProvider";
import { Icon } from "@/components/ui/Icon";
import { CardEmblem } from "@/components/ui/CardEmblem";

export function PartCard({ part, index = 0 }: { part: SearchPart; index?: number }) {
  const { openQuote } = useQuote();
  const cardRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!cardRef.current) return;
    if (typeof IntersectionObserver === "undefined") { setVisible(true); return; }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.12 });
    observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, []);
  const style = { "--card-delay": `${Math.min(index % 6, 5) * 45}ms` } as CSSProperties;
  const detailHref = `/parts/${part.slug.trim().toLowerCase()}`;
  return (
    <article ref={cardRef} className={`part-card ${visible ? "is-visible" : ""}`} style={style}>
      <div className="part-card-topline">
        <span className="part-category">{part.categoryName}</span>
        <span className="status-label"><span className="status-dot" />Quote-based sourcing</span>
      </div>
      <Link href={detailHref} prefetch={false} className="part-image" aria-label={`View ${part.partNumber}`}>
        <CardEmblem name={part.categoryIcon ?? "package"} size={72} className="part-card-emblem" />
        <span className="image-arrow"><Icon name="arrow-up-right" size={18} /></span>
      </Link>
      <div className="part-card-content">
        <div className="part-number mono-text">{part.partNumber}</div>
        <h3><Link href={detailHref} prefetch={false}>{part.title || part.partNumber}</Link></h3>
        <div className="part-card-meta">
          <span>{part.brandName}</span>
        </div>
      </div>
      <div className="part-card-actions">
        <button type="button" className="button button-primary button-small" onClick={() => openQuote({ entityId: part.partNumber, brand: part.brandName })}>Request Quote<Icon name="arrow-right" size={15} /></button>
        <Link href={detailHref} prefetch={false} className="part-view-details" aria-label={`View details for ${part.partNumber}`}>View details<Icon name="arrow-up-right" size={14}/></Link>
      </div>
    </article>
  );
}
