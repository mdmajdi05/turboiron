"use client";

import Image from "next/image";
import { useState } from "react";

type PartDetailVisualProps = {
  categorySlug: string;
  categoryName: string;
  partSlug: string;
};

const DEFAULT_VISUAL = "/images/placeholder-default.svg";

function getCategoryVisual(categorySlug: string): string {
  const safeSlug = categorySlug.toLowerCase().replace(/[^a-z0-9-]/g, "");
  return safeSlug ? `/images/placeholder-${safeSlug}.svg` : DEFAULT_VISUAL;
}

/**
 * Client boundary for the image fallback. Next.js Server Components cannot
 * receive DOM event handlers such as onError; keeping this interaction here
 * prevents product detail pages from crashing during render.
 */
export function PartDetailVisual({ categorySlug, categoryName, partSlug }: PartDetailVisualProps) {
  const [src, setSrc] = useState(() => getCategoryVisual(categorySlug));

  return (
    <div className="detail-media">
      <div className="detail-media-visual">
        <Image
          key={`${partSlug}-${src}`}
          src={src}
          alt={`${categoryName} component illustration`}
          fill
          sizes="(max-width: 760px) 88vw, 42vw"
          onError={() => {
            if (src !== DEFAULT_VISUAL) setSrc(DEFAULT_VISUAL);
          }}
        />
      </div>
      <span className="detail-media-label">Illustrative category visual</span>
    </div>
  );
}
