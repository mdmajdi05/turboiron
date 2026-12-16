"use client";
import { useQuote } from "@/components/enquiry/QuoteProvider";
import { Icon } from "@/components/ui/Icon";

export function QuoteButton({ entityId, brand, label = "Request Quote", className = "button button-primary" }: { entityId?: string; brand?: string; label?: string; className?: string }) {
  const { openQuote } = useQuote();
  return <button type="button" className={className} onClick={() => openQuote({ entityId, brand })}>{label}<Icon name="arrow-right" size={16}/></button>;
}
