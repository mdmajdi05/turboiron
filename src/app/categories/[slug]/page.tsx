import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { getCategoryBySlug, getPartsForCategory, getPartFilters } from "@/lib/catalog";
import { getFAQs, getSiteConfig } from "@/lib/data";
import { EntityLanding } from "@/components/catalog/EntityLanding";

export async function generateMetadata({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const [{ slug }, query] = await Promise.all([params, searchParams]); const category = await getCategoryBySlug(slug);
  const filtered = Object.values(query).some((value) => value !== undefined);
  return category ? createPageMetadata({ title: `${category.name} Industrial Spare Parts`, description: `${category.description} Browse related component references and request a quote for your equipment requirement.`, path: `/categories/${category.slug}`, noindex: filtered }) : { title: "Category not found", robots: { index: false, follow: false, nocache: true, nosnippet: true } };
}
export default async function CategoryDetailPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [{ slug }, query] = await Promise.all([params, searchParams]); const category = await getCategoryBySlug(slug);
  if (!category) notFound();
  const [result, faqs, filters, site] = await Promise.all([getPartsForCategory(slug, Number(Array.isArray(query.page) ? query.page[0] : query.page ?? 1)), getFAQs("category", { categoryName: category.name, partCount: category.count }), getPartFilters(), getSiteConfig()]);
  return <EntityLanding kind="category" name={category.name} slug={slug} description={category.description} result={result} faqs={faqs} filters={filters} siteDomain={site.domain}/>;
}
