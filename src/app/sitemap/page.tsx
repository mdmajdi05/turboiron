import type { Metadata } from "next";
import Link from "next/link";
import { createPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { getBrands, getCategories, getFooterSitemap, getGuides, getPlatforms, getSearchIndex, getSiteConfig } from "@/lib/data";
import { Icon } from "@/components/ui/Icon";

export const metadata: Metadata = createPageMetadata({
  title: "HTML Sitemap | TurboIron",
  description: "Complete HTML sitemap of TurboIron pages, component categories, OEM manufacturers, turbine platforms, and technical procurement guides.",
  path: "/sitemap",
});

export default async function HtmlSitemapPage() {
  const [sitemap, categories, brands, platforms, guides, searchIndex, site] = await Promise.all([
    getFooterSitemap(),
    getCategories(),
    getBrands(),
    getPlatforms(),
    getGuides(),
    getSearchIndex(),
    getSiteConfig(),
  ]);

  const seen = new Set<string>();
  const mainPages = [
    { label: "Home", href: "/" },
    ...sitemap.company,
    ...sitemap.catalogue,
    ...(sitemap.indexablePages ?? []),
  ].filter((item) => {
    if (!item.href || seen.has(item.href)) return false;
    seen.add(item.href);
    return true;
  });

  const sortedCategories = [...categories].sort((a, b) => a.name.localeCompare(b.name));
  const sortedBrands = brands.filter((brand) => brand.count >= 3).sort((a, b) => a.name.localeCompare(b.name));
  const sortedPlatforms = platforms.filter((platform) => platform.partCount >= 3).sort((a, b) => a.name.localeCompare(b.name));
  const sortedParts = searchIndex
    .filter((part) => part.seoIndexable)
    .sort((a, b) => (a.title || a.partNumber).localeCompare(b.title || b.partNumber));

  const totalLinks =
    mainPages.length +
    sortedCategories.length +
    sortedBrands.length +
    sortedPlatforms.length +
    guides.length +
    sortedParts.length;

  return (
    <div className="page-shell">
      <div className="container">
        <Breadcrumbs siteDomain={site.domain} items={[{ label: "Home", href: "/" }, { label: "HTML Sitemap" }]} />

        <header className="tax-hero-banner">
          <div className="tax-hero-copy">
            <span className="eyebrow">Directory Index</span>
            <h1>HTML Sitemap</h1>
            <p>Browse every page, component category, OEM manufacturer, turbine platform, and technical guide across TurboIron.</p>
          </div>
          <div className="tax-hero-stats">
            <div className="tax-stat-box"><strong>{totalLinks}</strong><span>Total HTML Links</span></div>
            <div className="tax-stat-box"><strong>6</strong><span>Sections</span></div>
          </div>
        </header>

        <div className="sitemap-page-grid">
          <section className="sitemap-page-card">
            <div className="sitemap-page-card-head">
              <h2><Icon name="workflow" size={18} /> Main Pages</h2>
              <span>{mainPages.length}</span>
            </div>
            <ul>
              {mainPages.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>
                    <span>{item.label}</span>
                    <small>{item.href}</small>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="sitemap-page-card">
            <div className="sitemap-page-card-head">
              <h2><Icon name="layers" size={18} /> Product Categories</h2>
              <span>{sortedCategories.length}</span>
            </div>
            <ul>
              {sortedCategories.map((cat) => (
                <li key={cat.slug}>
                  <Link href={`/categories/${cat.slug}`}>
                    <span>{cat.name}</span>
                    <small>/categories/{cat.slug}</small>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="sitemap-page-card">
            <div className="sitemap-page-card-head">
              <h2><Icon name="factory" size={18} /> OEM Manufacturers</h2>
              <span>{sortedBrands.length}</span>
            </div>
            <ul>
              {sortedBrands.map((brand) => (
                <li key={brand.slug}>
                  <Link href={`/brands/${brand.slug}`}>
                    <span>{brand.name}</span>
                    <small>/brands/{brand.slug}</small>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="sitemap-page-card">
            <div className="sitemap-page-card-head">
              <h2><Icon name="cpu" size={18} /> Turbine Platforms</h2>
              <span>{sortedPlatforms.length}</span>
            </div>
            <ul>
              {sortedPlatforms.map((plat) => (
                <li key={plat.slug}>
                  <Link href={`/platforms/${plat.slug}`}>
                    <span>{plat.name}</span>
                    <small>/platforms/{plat.slug}</small>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="sitemap-page-card sitemap-page-card-wide">
            <div className="sitemap-page-card-head">
              <h2><Icon name="file-text" size={18} /> Procurement &amp; Technical Guides</h2>
              <span>{guides.length}</span>
            </div>
            <ul className="sitemap-page-wide-list">
              {guides.map((guide) => (
                <li key={guide.slug}>
                  <Link href={`/blog/${guide.slug}`}>
                    <span>{guide.title}</span>
                    <small>/blog/{guide.slug}</small>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="sitemap-page-card sitemap-page-card-wide">
            <div className="sitemap-page-card-head">
              <h2><Icon name="package" size={18} /> Parts &amp; Products</h2>
              <span>{sortedParts.length}</span>
            </div>
            <ul className="sitemap-page-wide-list">
              {sortedParts.map((part) => (
                <li key={part.slug}>
                  <Link href={`/parts/${part.slug}`}>
                    <span>{part.title || part.partNumber}</span>
                    <small>/parts/{part.slug}</small>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
