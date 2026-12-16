import { Icon } from "@/components/ui/Icon";
import type { CSSProperties } from "react";
import type { IconName } from "@/types";

type CardEmblemProps = {
  name: IconName;
  size?: number;
  className?: string;
};

/**
 * Brand-specific card artwork. The vector glyph sits inside a restrained,
 * machined instrument plate inspired by TurboIron's turbine-and-metal logo.
 * Utility icons remain in Icon.tsx; this component is for decorative card art.
 */
export function CardEmblem({ name, size = 48, className = "" }: CardEmblemProps) {
  return (
    <span
      className={`card-emblem ${className}`.trim()}
      style={{ "--card-emblem-size": `${size}px` } as CSSProperties}
      aria-hidden="true"
    >
      <svg className="card-emblem-plate" viewBox="0 0 64 64" fill="none" focusable="false">
        <rect x="1.5" y="1.5" width="61" height="61" rx="15" fill="#E9EFF6" stroke="#C8D4E2" />
        <rect x="6" y="6" width="52" height="52" rx="11" fill="#F8FAFC" stroke="#D9E2EC" />
        <circle cx="32" cy="32" r="21" fill="#EDF3F9" stroke="#D1DCE8" />
        <circle cx="32" cy="32" r="16.5" stroke="#DCE5EE" strokeWidth="1.2" strokeDasharray="1.8 3.6" />
        <path d="M32 10.8a21.2 21.2 0 0 1 15 6.2" stroke="#2C6CB8" strokeWidth="3" strokeLinecap="round" />
        <path d="M12 32h4M48 32h4M32 12v4M32 48v4" stroke="#B5C4D4" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="11.5" cy="11.5" r="1.35" fill="#AFBDCC" />
        <circle cx="52.5" cy="52.5" r="1.35" fill="#AFBDCC" />
        <circle cx="48.2" cy="15.5" r="2" fill="#2C6CB8" />
      </svg>
      <span className="card-emblem-glyph">
        <Icon name={name} size={Math.round(size * 0.48)} strokeWidth={1.8} />
      </span>
    </span>
  );
}
