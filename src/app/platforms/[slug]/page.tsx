import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { getPlatformBySlug, getPartsForPlatform, getPartFilters } from "@/lib/catalog";
import { getFAQs, getSiteConfig } from "@/lib/data";
import { EntityLanding } from "@/components/catalog/EntityLanding";
export async function generateMetadata({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const [{ slug }, query] = await Promise.all([params, searchParams]); const platform = await getPlatformBySlug(slug);
  const filtered = Object.values(query).some((value) => value !== undefined);
  return platform ? createPageMetadata({ title: `${platform.name} Spare Parts`, description: `${platform.description} Explore associated references and request a quotation with the exact equipment details.`, path: `/platforms/${platform.slug}`, noindex: filtered || platform.partCount < 3 }) : { title: "Platform not found", robots: { index: false, follow: false, nocache: true, nosnippet: true } };
}
export default async function PlatformDetailPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [{ slug }, query] = await Promise.all([params, searchParams]); const platform = await getPlatformBySlug(slug); if (!platform) notFound();
  const result = await getPartsForPlatform(slug, Number(Array.isArray(query.page) ? query.page[0] : query.page ?? 1));
  const [faqs, filters, site] = await Promise.all([getFAQs("platform", { platformName: platform.name, partCount: result.total }), getPartFilters(), getSiteConfig()]);
  return <EntityLanding kind="platform" name={platform.name} slug={slug} description={platform.description} result={result} faqs={faqs} filters={filters} siteDomain={site.domain}/>;
}
