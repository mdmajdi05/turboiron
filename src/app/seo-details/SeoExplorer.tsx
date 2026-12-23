"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import {
  AUDIT_GROUPS,
  auditToCsv,
  type AuditDataset,
  type AuditGroup,
  type PageAudit,
} from "@/lib/seo-audit";

type StatusFilter = "all" | "indexable" | "noindex" | "sitemap" | "not-sitemap";
type GroupFilter = "All groups" | AuditGroup;

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "indexable", label: "Indexable" },
  { value: "noindex", label: "Noindex" },
  { value: "sitemap", label: "In sitemap" },
  { value: "not-sitemap", label: "Not in sitemap" },
];

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

function matchesStatus(record: PageAudit, status: StatusFilter): boolean {
  if (status === "all") return true;
  if (status === "indexable") return record.indexable;
  if (status === "noindex") return !record.indexable;
  if (status === "sitemap") return record.inSitemap;
  return !record.inSitemap;
}

function pageHaystack(record: PageAudit): string {
  return [
    record.name,
    record.route,
    record.group,
    record.pageType,
    record.metaTitle,
    record.metaDescription,
    record.description,
    record.h1,
    record.canonical,
    record.schema,
    record.keywords.join(" "),
  ]
    .join(" ")
    .toLowerCase();
}

function isConcreteHref(href: string): boolean {
  return href.startsWith("/") && !href.includes("{") && !href.includes("[") && !href.startsWith("#");
}

function isExternalHref(href: string): boolean {
  return /^(https?:\/\/|mailto:|tel:)/.test(href);
}

function formatCount(value: number): string {
  return value.toLocaleString("en-US");
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg className={`seo-chevron${open ? " is-open" : ""}`} viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
      <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function StatusPill({ tone, children }: { tone: "ok" | "warn" | "neutral"; children: ReactNode }) {
  return <span className={`seo-status seo-status--${tone}`}>{children}</span>;
}

function LinkList({ links, emptyLabel }: { links: { href: string; label: string; note?: string }[]; emptyLabel: string }) {
  if (!links.length) return <p className="seo-empty-copy">{emptyLabel}</p>;
  return (
    <ul className="seo-link-list">
      {links.map((link, index) => {
        const clickable = isConcreteHref(link.href) || isExternalHref(link.href);
        const external = isExternalHref(link.href);
        return (
          <li key={`${link.href}-${link.label}-${index}`}>
            <code>{link.href}</code>
            {clickable ? (
              <a href={link.href} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
                {link.label}
              </a>
            ) : (
              <span>{link.label}</span>
            )}
            {link.note && <small>{link.note}</small>}
          </li>
        );
      })}
    </ul>
  );
}

function AuditCard({
  record,
  open,
  onToggle,
}: {
  record: PageAudit;
  open: boolean;
  onToggle: () => void;
}) {
  const bodyId = `audit-body-${record.id}`;
  return (
    <article className={`seo-card${open ? " is-open" : ""}${record.indexable ? "" : " is-noindex"}`}>
      <button
        type="button"
        className="seo-card-summary"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={onToggle}
      >
        <span className="seo-card-main">
          <span className="seo-card-meta">
            <span className="seo-group-tag">{record.group}</span>
            <span className="seo-type-tag">{record.pageType}</span>
            <code className="seo-route">{record.route}</code>
          </span>
          <strong className="seo-card-title">{record.name}</strong>
          <span className="seo-card-subtitle">{record.metaTitle}</span>
        </span>
        <span className="seo-card-side">
          <span className="seo-card-pills">
            {record.indexable ? <StatusPill tone="ok">Indexable</StatusPill> : <StatusPill tone="warn">Noindex</StatusPill>}
            {record.inSitemap ? <StatusPill tone="neutral">In sitemap</StatusPill> : <StatusPill tone="neutral">Not in sitemap</StatusPill>}
          </span>
          <span className="seo-toggle-label">
            {open ? "Collapse" : "Expand"} <Chevron open={open} />
          </span>
        </span>
      </button>

      {open && (
        <div className="seo-card-body" id={bodyId}>
          <dl className="seo-meta-grid">
            <div>
              <dt>Title tag</dt>
              <dd>{record.metaTitle}</dd>
            </div>
            <div>
              <dt>Meta description</dt>
              <dd>{record.metaDescription}</dd>
            </div>
            <div>
              <dt>H1</dt>
              <dd>{record.h1}</dd>
            </div>
            <div>
              <dt>Canonical</dt>
              <dd><code>{record.canonical}</code></dd>
            </div>
            <div>
              <dt>Robots</dt>
              <dd>{record.robots}</dd>
            </div>
            <div>
              <dt>Open Graph type</dt>
              <dd>{record.ogType}</dd>
            </div>
            <div className="seo-meta-grid-wide">
              <dt>JSON-LD schema</dt>
              <dd>{record.schema}</dd>
            </div>
          </dl>

          <section className="seo-detail-block">
            <h3>Page description</h3>
            <p>{record.description}</p>
          </section>

          <section className="seo-detail-block">
            <h3>Keywords &amp; query themes</h3>
            <div className="seo-keyword-list">
              {record.keywords.map((keyword) => (
                <span className="seo-keyword" key={keyword}>{keyword}</span>
              ))}
            </div>
          </section>

          <section className="seo-detail-block">
            <h3>Section-wise breakdown</h3>
            <ol className="seo-section-list">
              {record.sections.map((section) => (
                <li key={section.name}>
                  <strong>{section.name}</strong>
                  <span>{section.detail}</span>
                </li>
              ))}
            </ol>
          </section>

          <div className="seo-link-columns">
            <section className="seo-detail-block">
              <h3>Internal links <small>({record.internalLinks.length})</small></h3>
              <LinkList links={record.internalLinks} emptyLabel="No page-specific internal links recorded." />
            </section>
            <section className="seo-detail-block">
              <h3>External links <small>({record.externalLinks.length})</small></h3>
              <LinkList links={record.externalLinks} emptyLabel="No external links on this page." />
            </section>
          </div>

          <section className="seo-detail-block">
            <h3>Technical SEO details</h3>
            <dl className="seo-fact-grid">
              {record.technical.map((fact) => (
                <div key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          {record.notes && <p className="seo-card-note">{record.notes}</p>}
        </div>
      )}
    </article>
  );
}

export function SeoExplorer({ dataset }: { dataset: AuditDataset }) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<GroupFilter>("All groups");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [pageSize, setPageSize] = useState(20);
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [exporting, setExporting] = useState(false);
  const explorerRef = useRef<HTMLElement>(null);

  const searchablePages = useMemo(
    () => dataset.pages.map((record) => ({ record, haystack: pageHaystack(record) })),
    [dataset.pages],
  );

  const groupCounts = useMemo(() => {
    const counts = new Map<GroupFilter, number>();
    counts.set("All groups", dataset.pages.length);
    for (const name of AUDIT_GROUPS) counts.set(name, 0);
    for (const record of dataset.pages) counts.set(record.group, (counts.get(record.group) ?? 0) + 1);
    return counts;
  }, [dataset.pages]);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredPages = useMemo(() => {
    return searchablePages
      .filter(({ record, haystack }) => {
        if (group !== "All groups" && record.group !== group) return false;
        if (!matchesStatus(record, status)) return false;
        if (normalizedQuery && !haystack.includes(normalizedQuery)) return false;
        return true;
      })
      .map(({ record }) => record);
  }, [searchablePages, group, status, normalizedQuery]);

  const totalRecords = filteredPages.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * pageSize;
  const pageEnd = pageStart + pageSize;
  const visibleItems = filteredPages.slice(pageStart, pageEnd);

  const visibleIds = useMemo(() => visibleItems.map((item) => item.id), [visibleItems]);
  const allVisibleOpen = visibleIds.length > 0 && visibleIds.every((id) => expanded.has(id));

  const resetPaging = () => setPage(1);

  const selectGroup = (next: GroupFilter) => {
    setGroup(next);
    resetPaging();
  };

  const toggleRecord = (id: string) => {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAllVisible = () => {
    setExpanded((current) => {
      const next = new Set(current);
      if (allVisibleOpen) {
        for (const id of visibleIds) next.delete(id);
      } else {
        for (const id of visibleIds) next.add(id);
      }
      return next;
    });
  };

  const clearFilters = () => {
    setQuery("");
    setGroup("All groups");
    setStatus("all");
    resetPaging();
  };

  const goToPage = (next: number) => {
    const clamped = Math.min(Math.max(1, next), totalPages);
    setPage(clamped);
    explorerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleExport = () => {
    if (exporting) return;
    setExporting(true);
    try {
      const csv = auditToCsv(filteredPages);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `turboiron-seo-page-audit-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  const pageNumbers = useMemo(() => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1);
    const numbers = new Set<number>([1, totalPages, safePage - 1, safePage, safePage + 1]);
    if (safePage <= 3) [2, 3, 4].forEach((number) => numbers.add(number));
    if (safePage >= totalPages - 2) [totalPages - 3, totalPages - 2, totalPages - 1].forEach((number) => numbers.add(number));
    const sorted = [...numbers].filter((number) => number >= 1 && number <= totalPages).sort((a, b) => a - b);
    const output: (number | "ellipsis")[] = [];
    sorted.forEach((number, index) => {
      if (index > 0 && number - sorted[index - 1] > 1) output.push("ellipsis");
      output.push(number);
    });
    return output;
  }, [totalPages, safePage]);

  const showingFrom = totalRecords === 0 ? 0 : pageStart + 1;
  const showingTo = Math.min(pageEnd, totalRecords);
  const activeFilters = Boolean(normalizedQuery) || group !== "All groups" || status !== "all";
  const groupTabs: GroupFilter[] = ["All groups", ...AUDIT_GROUPS];

  return (
    <section className="seo-explorer" id="page-explorer" ref={explorerRef} aria-labelledby="seo-explorer-heading">
      <header className="seo-explorer-head">
        <div>
          <p className="seo-kicker">Page-wise audit</p>
          <h2 id="seo-explorer-heading">Page explorer</h2>
          <p>
            Every static page, route template, brand, category, platform, guide and technical endpoint.
            Filter by page group or status, search metadata, expand a page for its links, sections and technical details, or export the filtered set.
          </p>
        </div>
        <div className="seo-explorer-actions">
          <button type="button" className="seo-btn seo-btn-primary" onClick={handleExport} disabled={exporting || totalRecords === 0}>
            {exporting ? "Preparing CSV…" : `Export CSV (${formatCount(totalRecords)} rows)`}
          </button>
        </div>
      </header>

      <div className="seo-group-tabs" role="tablist" aria-label="Filter by page group">
        {groupTabs.map((name) => (
          <button
            key={name}
            type="button"
            role="tab"
            aria-selected={group === name}
            className={`seo-group-tab${group === name ? " is-active" : ""}`}
            onClick={() => selectGroup(name)}
          >
            <span>{name}</span>
            <small>{formatCount(groupCounts.get(name) ?? 0)}</small>
          </button>
        ))}
      </div>

      <div className="seo-toolbar">
        <label className="seo-field seo-field-search">
          <span>Search pages, routes, metadata or keywords</span>
          <div className="seo-input-wrap">
            <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
              <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                resetPaging();
              }}
              placeholder="e.g. /brands/ge, Product schema, LM2500, canonical…"
              aria-label="Search pages, routes, metadata or keywords"
            />
            {query && (
              <button
                type="button"
                className="seo-input-clear"
                aria-label="Clear search"
                onClick={() => {
                  setQuery("");
                  resetPaging();
                }}
              >
                ×
              </button>
            )}
          </div>
        </label>

        <label className="seo-field">
          <span>Index status</span>
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as StatusFilter);
              resetPaging();
            }}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </label>

        <label className="seo-field">
          <span>Rows per page</span>
          <select
            value={pageSize}
            onChange={(event) => {
              setPageSize(Number(event.target.value));
              resetPaging();
            }}
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>{size}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="seo-results-bar">
        <p>
          Showing <strong>{formatCount(showingFrom)}–{formatCount(showingTo)}</strong> of <strong>{formatCount(totalRecords)}</strong> matching pages
        </p>
        <div className="seo-results-actions">
          {visibleItems.length > 0 && (
            <button type="button" className="seo-btn seo-btn-ghost" onClick={toggleAllVisible}>
              {allVisibleOpen ? "Collapse this page" : "Expand this page"}
            </button>
          )}
          {expanded.size > 0 && (
            <button type="button" className="seo-btn seo-btn-ghost" onClick={() => setExpanded(new Set())}>
              Collapse all ({formatCount(expanded.size)})
            </button>
          )}
          {activeFilters && (
            <button type="button" className="seo-btn seo-btn-ghost" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
      </div>

      {visibleItems.length > 0 ? (
        <div className="seo-card-list">
          {visibleItems.map((record) => (
            <AuditCard
              key={record.id}
              record={record}
              open={expanded.has(record.id)}
              onToggle={() => toggleRecord(record.id)}
            />
          ))}
        </div>
      ) : (
        <div className="seo-empty-state">
          <strong>No pages match these filters</strong>
          <p>Try a different group, status or search term.</p>
          <button type="button" className="seo-btn seo-btn-ghost" onClick={clearFilters}>Clear filters</button>
        </div>
      )}

      {totalPages > 1 && (
        <nav className="seo-pagination" aria-label="Page explorer pagination">
          <button type="button" className="seo-page-btn" onClick={() => goToPage(safePage - 1)} disabled={safePage <= 1}>
            ← Prev
          </button>
          <div className="seo-page-numbers">
            {pageNumbers.map((entry, index) =>
              entry === "ellipsis" ? (
                <span key={`ellipsis-${index}`} className="seo-page-ellipsis">…</span>
              ) : (
                <button
                  key={entry}
                  type="button"
                  className={`seo-page-btn${entry === safePage ? " is-current" : ""}`}
                  aria-current={entry === safePage ? "page" : undefined}
                  onClick={() => goToPage(entry)}
                >
                  {entry}
                </button>
              ),
            )}
          </div>
          <button type="button" className="seo-page-btn" onClick={() => goToPage(safePage + 1)} disabled={safePage >= totalPages}>
            Next →
          </button>
          <span className="seo-page-status">Page {formatCount(safePage)} of {formatCount(totalPages)}</span>
        </nav>
      )}
    </section>
  );
}
