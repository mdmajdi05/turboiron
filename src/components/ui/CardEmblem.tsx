import { Icon } from "@/components/ui/Icon";
import type { CSSProperties } from "react";
import type { IconName } from "@/types";

type CardEmblemProps = {
  name: IconName;
  size?: number;
  className?: string;
};

/**
 * Redesigned dual-tone industrial badge plate.
 * Uses clean geometric framing and steel-blue accents without heavy metallic clutter.
 */
export function CardEmblem({ name, size = 48, className = "" }: CardEmblemProps) {
  return (
    <span
      className={`card-emblem ${className}`.trim()}
      style={{ "--card-emblem-size": `${size}px` } as CSSProperties}
      aria-hidden="true"
    >
      <svg className="card-emblem-plate" viewBox="0 0 64 64" fill="none" focusable="false">
        <defs>
          <linearGradient id="ti-plate-bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EFF6FF" />
            <stop offset="100%" stopColor="#DBEAFE" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#ti-plate-bg)" stroke="#BFDBFE" strokeWidth="1.5" />
        <rect x="8" y="8" width="48" height="48" rx="12" fill="#FFFFFF" fillOpacity="0.72" />
        <path d="M18 8h28" stroke="#2563EB" strokeOpacity="0.45" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="52" cy="12" r="2.2" fill="#2563EB" />
      </svg>
      <span className="card-emblem-glyph">
        <Icon name={name} size={Math.round(size * 0.46)} strokeWidth={1.9} />
      </span>
    </span>
  );
}
