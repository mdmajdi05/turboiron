"use client";
import { createContext, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { QuoteModal } from "@/components/enquiry/QuoteModal";

export type QuotePrefill = { entityId?: string; brand?: string; quantity?: string; message?: string; urgent?: boolean };
type QuoteContextValue = {
  isOpen: boolean;
  prefill: QuotePrefill;
  openQuote: (initial?: QuotePrefill) => void;
  closeQuote: () => void;
};
const QuoteContext = createContext<QuoteContextValue | null>(null);

export function QuoteProvider({ children, salesEmail }: { children: ReactNode; salesEmail: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [prefill, setPrefill] = useState<QuotePrefill>({});
  const value = useMemo<QuoteContextValue>(() => ({
    isOpen,
    prefill,
    openQuote: (initial = {}) => { setPrefill(initial); setIsOpen(true); },
    closeQuote: () => setIsOpen(false),
  }), [isOpen, prefill]);
  return <QuoteContext.Provider value={value}>{children}<QuoteModal salesEmail={salesEmail} /></QuoteContext.Provider>;
}

export function useQuote() {
  const context = useContext(QuoteContext);
  if (!context) throw new Error("useQuote must be used inside QuoteProvider");
  return context;
}
