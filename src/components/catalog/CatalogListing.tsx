import Link from "next/link";
import type { PartFilters, PartPageResult, Category, Brand, Platform } from "@/types";
import { PartGrid } from "@/components/catalog/PartGrid";
import { Pagination } from "@/components/catalog/Pagination";
import { ProductFilterSidebar } from "@/components/catalog/ProductFilterSidebar";
import { Icon } from "@/components/ui/Icon";

export function CatalogListing({
  title,
  description,
  eyebrow = "Parts catalogue",
  result,
  filters,
  current = {},
}: {
  title: string;
  description: string;
  eyebrow?: string;
  result: PartPageResult;
  filters: { categories: Category[]; brands: Brand[]; platforms: Platform[] };
  current?: PartFilters;
  backHref?: string;
}) {
  const firstResult = result.total === 0 ? 0 : (result.page - 1) * result.pageSize + 1;
  const lastResult = Math.min(result.page * result.pageSize, result.total);

  return (
    <div className="page-shell">
      <div className="container">
        <div className="page-intro catalog-page-intro">
          <div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>
          <Link className="button button-primary" href="/contact">Request custom BOM quote<Icon name="arrow-right" size={16}/></Link>
        </div>
        <div className="catalog-toolbar">
          <div className="catalog-result-count">Showing matching parts</div>
          <div className="catalog-sort">Page {result.page} of {result.pageCount}</div>
        </div>
        <div className="catalog-layout">
          <ProductFilterSidebar categories={filters.categories} brands={filters.brands} current={current}/>
          <div className="catalog-results">
            <PartGrid parts={result.parts} emptyQuery={current.q ?? ""}/>
            <Pagination page={result.page} pageCount={result.pageCount} filters={current}/>
          </div>
        </div>
      </div>
    </div>
  );
}
