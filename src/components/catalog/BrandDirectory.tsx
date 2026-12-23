"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { BrandGroup } from "@/types";
import { Icon } from "@/components/ui/Icon";
import { CardEmblem } from "@/components/ui/CardEmblem";
import { BrandMark } from "@/components/ui/BrandMark";

export function BrandDirectory({ groups }: { groups: BrandGroup[] }) {
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  const visibleGroups = useMemo(() => groups
    .map((group) => ({
      ...group,
      brands: group.brands
        .filter((brand) => !normalizedQuery || brand.name.toLowerCase().includes(normalizedQuery))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    }))
    .filter((group) => group.brands.length > 0), [groups, normalizedQuery]);

  return (
    <div className="brand-directory">
      <label className="brand-directory-search">
        <Icon name="search" size={18} />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search brands..."
          aria-label="Search brands"
        />
        {query && <button type="button" aria-label="Clear brand search" onClick={() => setQuery("")}><Icon name="x" size={15}/></button>}
      </label>

      {visibleGroups.length > 0 ? (
        <div className="brand-directory-grid">
          {visibleGroups.map((group) => (
            <section className="brand-directory-group" key={group.slug}>
              <header className="brand-directory-group-header">
                <CardEmblem name={group.icon ?? "factory"} size={44} className="brand-directory-group-icon" />
                <div>
                  <h2>{group.name}</h2>
                  {group.description && <p>{group.description}</p>}
                </div>
              </header>
              <div className="brand-directory-list">
                {group.brands.map((brand) => (
                  <Link className="brand-directory-row" href={`/brands/${brand.slug}`} key={brand.slug} prefetch={false}>
                    <span className="brand-directory-identity">
                      <BrandMark name={brand.name} logo={brand.logo} size={28} className="brand-directory-logo" />
                      <strong>{brand.name}</strong>
                    </span>
                    <span className="brand-directory-action">View parts</span>
                    <Icon name="arrow-right" size={16} strokeWidth={1.5}/>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="brand-directory-empty">
          <Icon name="search-x" size={22}/>
          <p>No brands match your search</p>
          <button type="button" onClick={() => setQuery("")}>Clear search</button>
        </div>
      )}
    </div>
  );
}
