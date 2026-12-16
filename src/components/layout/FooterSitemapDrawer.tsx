"use client";
import Link from "next/link";
import { useState } from "react";
import type { SitemapItem } from "@/types";
import { Icon } from "@/components/ui/Icon";

type SitemapSection = {
  title: string;
  items: SitemapItem[];
};

export function FooterSitemapDrawer({ sections }: { sections: SitemapSection[] }) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("");

  const totalLinks = sections.reduce((sum, sec) => sum + sec.items.length, 0);
  const q = filter.trim().toLowerCase();

  return (
    <div className="container footer-sitemap-shell">
      <div className="footer-sitemap-bar">
        <button
          type="button"
          className={`footer-sitemap-trigger${open ? " is-open" : ""}`}
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
        >
          <span className="footer-sitemap-trigger-left">
            <Icon name="workflow" size={17} />
            <strong>HTML Sitemap</strong>
            <span className="footer-sitemap-count">{totalLinks} links</span>
          </span>
          <span className="footer-sitemap-trigger-right">
            <span>{open ? "Hide links" : "Click to view all HTML links"}</span>
            <Icon name="chevron-down" size={16} />
          </span>
        </button>
      </div>

      {open && (
        <div className="footer-sitemap-panel" role="region" aria-label="HTML Sitemap">
          <div className="footer-sitemap-panel-head">
            <div>
              <h3>Complete Website HTML Sitemap</h3>
              <p>Direct HTML links to all pages, categories, manufacturers, platforms, and guides.</p>
            </div>
            <label className="footer-sitemap-search">
              <Icon name="search" size={15} />
              <input
                type="search"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Filter sitemap links..."
                aria-label="Filter sitemap links"
              />
            </label>
          </div>

          <div className="footer-sitemap-columns">
            {sections.map((section) => {
              const filtered = q
                ? section.items.filter(
                    (item) =>
                      item.label.toLowerCase().includes(q) ||
                      item.href.toLowerCase().includes(q)
                  )
                : section.items;

              if (!filtered.length) return null;

              return (
                <section className="footer-sitemap-card" key={section.title}>
                  <div className="footer-sitemap-card-head">
                    <h4>{section.title}</h4>
                    <span>{filtered.length}</span>
                  </div>
                  <ul>
                    {filtered.map((item) => (
                      <li key={`${section.title}-${item.href}-${item.label}`}>
                        <Link href={item.href}>
                          <span>{item.label}</span>
                          <small>{item.href}</small>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
