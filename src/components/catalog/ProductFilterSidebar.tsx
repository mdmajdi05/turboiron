"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { Brand, Category, PartFilters } from "@/types";
import { Icon } from "@/components/ui/Icon";

export function ProductFilterSidebar({
  categories,
  brands,
  current,
}: {
  categories: Category[];
  brands: Brand[];
  current: PartFilters;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(current.q ?? "");
  const [category, setCategory] = useState(current.category ?? "");
  const [brand, setBrand] = useState(current.brand ?? "");
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [showAllBrands, setShowAllBrands] = useState(false);

  useEffect(() => {
    setQuery(current.q ?? "");
    setCategory(current.category ?? "");
    setBrand(current.brand ?? "");
  }, [current.q, current.category, current.brand]);

  const orderedCategories = useMemo(
    () => [...categories].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    [categories],
  );
  const orderedBrands = useMemo(
    () => [...brands].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    [brands],
  );

  const navigate = useCallback((next: { q?: string; category?: string; brand?: string }) => {
    const params = new URLSearchParams();
    const nextQuery = next.q ?? query;
    const nextCategory = next.category ?? category;
    const nextBrand = next.brand ?? brand;
    if (nextQuery.trim()) params.set("q", nextQuery.trim().slice(0, 64));
    if (nextCategory) params.set("category", nextCategory);
    if (nextBrand) params.set("brand", nextBrand);
    if (current.platform) params.set("platform", current.platform);
    if (current.availability) params.set("availability", current.availability);
    const sort = nextQuery.trim() ? "relevance" : current.sort && current.sort !== "relevance" ? current.sort : "newest";
    params.set("sort", sort);
    const search = params.toString();
    router.push(search ? `/parts?${search}` : "/parts", { scroll: false });
  }, [query, category, brand, current.sort, current.platform, current.availability, router]);

  useEffect(() => {
    if (query.trim() === (current.q ?? "").trim()) return;
    const timeout = window.setTimeout(() => navigate({ q: query }), 250);
    return () => window.clearTimeout(timeout);
  }, [query, current.q, navigate]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate({ q: query });
  }

  function selectCategory(value: string) {
    const next = category === value ? "" : value;
    setCategory(next);
    navigate({ category: next });
  }

  function selectBrand(value: string) {
    const next = brand === value ? "" : value;
    setBrand(next);
    navigate({ brand: next });
  }

  const visibleCategories = showAllCategories ? orderedCategories : orderedCategories.slice(0, 6);
  const visibleBrands = showAllBrands ? orderedBrands : orderedBrands.slice(0, 7);

  return (
    <aside className="filter-panel product-filter-panel" aria-label="Product filters">
      <div className="product-filter-heading">
        <h2><Icon name="sliders" size={18} />Filter Products</h2>
        <button type="button" onClick={() => router.push("/parts", { scroll: false })}>Reset</button>
      </div>

      <form id="catalog-search" className="product-filter-search" onSubmit={submitSearch} role="search">
        <Icon name="search" size={17} />
        <input
          type="search"
          name="q"
          value={query}
          onChange={(event) => setQuery(event.target.value.slice(0, 64))}
          maxLength={64}
          autoComplete="off"
          placeholder="Search part number or OEM..."
          aria-label="Search part number or OEM"
        />
        {query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(""); navigate({ q: "" }); }}><Icon name="x" size={15} /></button>}
      </form>

      <section className="product-filter-group" aria-labelledby="product-filter-categories">
        <div className="product-filter-group-heading">
          <h3 id="product-filter-categories">Categories</h3>
          <span>Categories</span>
        </div>
        <div className="product-filter-options">
          {visibleCategories.map((item) => (
            <label className="product-filter-option" key={item.slug}>
              <input type="checkbox" checked={category === item.slug} onChange={() => selectCategory(item.slug)} />
              <span className="product-filter-option-name">{item.name}</span>

            </label>
          ))}
        </div>
        {orderedCategories.length > 6 && (
          <button className="product-filter-expand" type="button" onClick={() => setShowAllCategories((value) => !value)}>
            {showAllCategories ? "Show fewer categories" : "Show all categories"} <Icon name={showAllCategories ? "chevron-up" : "arrow-right"} size={14} />
          </button>
        )}
      </section>

      <section className="product-filter-group" aria-labelledby="product-filter-brands">
        <div className="product-filter-group-heading">
          <h3 id="product-filter-brands">OEM Manufacturers</h3>
          <span>OEMs</span>
        </div>
        <div className="product-filter-options">
          {visibleBrands.map((item) => (
            <label className="product-filter-option" key={item.slug}>
              <input type="checkbox" checked={brand === item.slug} onChange={() => selectBrand(item.slug)} />
              <span className="product-filter-option-name">{item.name}</span>

            </label>
          ))}
        </div>
        {orderedBrands.length > 7 && (
          <button className="product-filter-expand" type="button" onClick={() => setShowAllBrands((value) => !value)}>
            {showAllBrands ? "Show fewer manufacturers" : "Show all OEMs"} <Icon name={showAllBrands ? "chevron-up" : "arrow-right"} size={14} />
          </button>
        )}
      </section>
    </aside>
  );
}
