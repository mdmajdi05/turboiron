import Link from "next/link";
import type { PartFilters } from "@/types";

function buildHref(filters: PartFilters, page: number) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.category) params.set("category", filters.category);
  if (filters.brand) params.set("brand", filters.brand);
  if (filters.platform) params.set("platform", filters.platform);
  if (filters.availability) params.set("availability", filters.availability);
  if (filters.sort) params.set("sort", filters.sort);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/parts?${query}` : "/parts";
}

export function Pagination({ page, pageCount, filters }: { page: number; pageCount: number; filters: PartFilters }) {
  if (pageCount <= 1) return null;
  const start = Math.max(1, Math.min(page - 2, pageCount - 4));
  const end = Math.min(pageCount, start + 4);
  const pages = Array.from({ length: end - start + 1 }, (_, index) => start + index);
  return (
    <nav className="pagination" aria-label="Catalogue pages">
      <Link href={buildHref(filters, Math.max(1, page - 1))} aria-disabled={page === 1} className={page === 1 ? "page-control disabled" : "page-control"}>Previous</Link>
      <div className="page-numbers">
        {pages.map((item) => <Link key={item} href={buildHref(filters, item)} aria-current={item === page ? "page" : undefined} className={item === page ? "page-number active" : "page-number"}>{item}</Link>)}
      </div>
      <Link href={buildHref(filters, Math.min(pageCount, page + 1))} aria-disabled={page === pageCount} className={page === pageCount ? "page-control disabled" : "page-control"}>Next</Link>
    </nav>
  );
}
