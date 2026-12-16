"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent, type ChangeEvent } from "react";
import type { SearchPart } from "@/types";
import { useQuote } from "@/components/enquiry/QuoteProvider";
import { Icon } from "@/components/ui/Icon";
import { CardEmblem } from "@/components/ui/CardEmblem";

type SearchResponse = { results: SearchPart[]; query: string };
export function GlobalSearch({ variant = "hero" }: { variant?: "hero" | "compact" }) {
  const { openQuote } = useQuote();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchPart[]>([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [loading, setLoading] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const normalized = query.trim();
    if (normalized.length < 2) { setResults([]); setLoading(false); return; }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(normalized)}`, { signal: controller.signal });
        if (!response.ok) throw new Error("Search failed");
        const data = await response.json() as SearchResponse;
        setResults(data.results ?? []);
        setActiveIndex(-1);
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") setResults([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 200);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [query]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onEscape = (event: globalThis.KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onEscape);
    return () => { document.removeEventListener("pointerdown", onPointerDown); window.removeEventListener("keydown", onEscape); };
  }, []);

  const inputChanged = (event: ChangeEvent<HTMLInputElement>) => {
    const clean = event.target.value.replace(/[\u0000-\u001F\u007F]/g, "").slice(0, 64);
    setQuery(clean);
    setOpen(true);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") { event.preventDefault(); setOpen(true); setActiveIndex((value) => Math.min(value + 1, results.length - 1)); }
    if (event.key === "ArrowUp") { event.preventDefault(); setActiveIndex((value) => Math.max(value - 1, -1)); }
    if (event.key === "Enter") {
      if (activeIndex >= 0 && results[activeIndex]) window.location.href = `/parts/${results[activeIndex].slug}`;
      else if (results[0]) window.location.href = `/parts/${results[0].slug}`;
      else if (query.trim()) openQuote({ entityId: query.trim() });
    }
  };

  return (
    <div ref={rootRef} className={`global-search ${variant === "compact" ? "global-search-compact" : ""}`}>
      <div className={`search-input-wrap ${open && query.length >= 2 ? "is-active" : ""}`}>
        <Icon name="search" size={20} className="search-icon" />
        <input
          ref={inputRef}
          value={query}
          onChange={inputChanged}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          type="search"
          maxLength={64}
          autoComplete="off"
          placeholder="Search part number, NSN, CAGE, brand or description"
          aria-label="Search catalogue"
          aria-expanded={open && query.length >= 2}
          aria-controls="global-search-results"
          role="combobox"
          aria-autocomplete="list"
        />
        {loading && <span className="search-loading"><Icon name="loader" size={17} /></span>}
        {query && <button className="search-clear" type="button" onClick={() => { setQuery(""); setResults([]); setOpen(false); inputRef.current?.focus(); }} aria-label="Clear search"><Icon name="x" size={17} /></button>}
        <button type="button" className="search-submit" onClick={() => { if (results[0]) window.location.href = `/parts/${results[0].slug}`; else if (query.trim()) window.location.href = `/parts?q=${encodeURIComponent(query.trim())}`; }}>Search</button>
      </div>
      {open && query.trim().length >= 2 && (
        <div className="search-dropdown" id="global-search-results" role="listbox" aria-label="Matching catalogue parts">
          {results.length > 0 ? (
            <>
              <div className="dropdown-heading"><span>Catalogue matches</span><span>{results.length} results</span></div>
              {results.map((part, index) => (
                <div className={`search-result ${activeIndex === index ? "is-active" : ""}`} role="option" aria-selected={activeIndex === index} key={part.id}>
                  <Link href={`/parts/${part.slug}`} className="search-result-main" onClick={() => setOpen(false)}>
                    <CardEmblem name={part.categoryIcon ?? "package"} size={42} className="search-result-icon" />
                    <span className="search-result-text">
                      <strong className="mono-text">{part.partNumber}</strong>
                      <span>{part.title}</span>
                      <small>{part.brandName} <span>·</span> {part.categoryName}</small>
                    </span>
                    <span className="search-match-badge">Available in Catalogue</span>
                  </Link>
                  <button className="search-result-quote" type="button" onClick={() => { setOpen(false); openQuote({ entityId: part.partNumber, brand: part.brandName }); }}>Request Quote</button>
                </div>
              ))}
              <div className="dropdown-footer"><Link href={`/parts?q=${encodeURIComponent(query)}`} onClick={() => setOpen(false)}>View all matching parts <Icon name="arrow-right" size={15} /></Link></div>
            </>
          ) : loading ? (
            <div className="dropdown-empty"><span className="spinner" />Searching catalogue</div>
          ) : (
            <div className="search-result search-result-custom" role="option" aria-selected={false}>
              <div className="search-result-main" onClick={() => { setOpen(false); openQuote({ entityId: query.trim() }); }} style={{ cursor: "pointer" }}>
                <CardEmblem name="package" size={42} className="search-result-icon" />
                <span className="search-result-text">
                  <strong className="mono-text">{query.trim()}</strong>
                  <span>Custom Sourcing Request — {query.trim()}</span>
                  <small>Not listed in online index <span>·</span> Source via TurboIron RFQ Desk</small>
                </span>
                <span className="search-match-badge search-custom-badge">Source by Quote</span>
              </div>
              <button className="search-result-quote" type="button" onClick={() => { setOpen(false); openQuote({ entityId: query.trim() }); }}>Request Quote</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
