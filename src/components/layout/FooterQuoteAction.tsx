"use client";
import { useQuote } from "@/components/enquiry/QuoteProvider";
export function FooterQuoteAction({ label }: { label: string }) { const { openQuote } = useQuote(); return <button className="footer-quote-action" type="button" onClick={() => openQuote()}>{label}</button>; }
