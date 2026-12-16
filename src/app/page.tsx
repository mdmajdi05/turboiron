import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";
import { HomePage } from "@/components/home/HomePage";
import { getBrands, getCategories, getFAQs, getGuides, getGroups, getHomeContent, getServices, getSiteConfig } from "@/lib/data";

export const metadata: Metadata = createPageMetadata({
  title: "Gas Turbine & Industrial Spare Parts Sourcing",
  description: "Find gas turbine and industrial spare parts by OEM part number, manufacturer or equipment reference. Send your requirement to TurboIron for a quotation.",
  path: "/",
});

export default async function Page() {
  const [categories, groups, brands, services, guides, faqs, homeContent, site] = await Promise.all([
    getCategories(),
    getGroups(),
    getBrands(),
    getServices(),
    getGuides(),
    getFAQs("home"),
    getHomeContent(),
    getSiteConfig(),
  ]);

  return <HomePage categories={categories} groups={groups} brands={brands} services={services} guides={guides} faqs={faqs} homeContent={homeContent} site={site} />;
}
