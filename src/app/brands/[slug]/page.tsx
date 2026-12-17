import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { getBrandBySlug, getPartsForBrand, getPartFilters } from "@/lib/catalog";
import { getFAQs, getSiteConfig } from "@/lib/data";
import { EntityLanding } from "@/components/catalog/EntityLanding";
export async function generateMetadata({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const [{ slug }, query] = await Promise.all([params, searchParams]); const brand = await getBrandBySlug(slug);
  const filtered = Object.values(query).some((value) => value !== undefined);
  return brand ? createPageMetadata({ title: `${brand.name} Industrial Spare Parts`, description: `Explore ${brand.name} component references for gas turbine and industrial equipment. Request a quotation with the full part number and application details.`, path: `/brands/${brand.slug}`, noindex: filtered || brand.count < 3 }) : { title: "Brand not found", robots: { index: false, follow: false, nocache: true, nosnippet: true } };
}
export default async function BrandDetailPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [{ slug }, query] = await Promise.all([params, searchParams]); const brand = await getBrandBySlug(slug); if (!brand) notFound();
  const [result, faqs, filters, site] = await Promise.all([getPartsForBrand(slug, Number(Array.isArray(query.page) ? query.page[0] : query.page ?? 1)), getFAQs("brand", { brandName: brand.name, partCount: brand.count }), getPartFilters(), getSiteConfig()]);
  return <EntityLanding kind="brand" name={brand.name} slug={slug} description={brand.description} result={result} faqs={faqs} filters={filters} siteDomain={site.domain}/>;
}
