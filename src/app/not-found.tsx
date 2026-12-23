import Link from "next/link";
import type { Metadata } from "next";
import { GlobalSearch } from "@/components/search/GlobalSearch";
import { Icon } from "@/components/ui/Icon";
import { getBrands, getCategories, getSiteConfig } from "@/lib/data";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false, nocache: true, nosnippet: true },
};

function brandCode(name: string): string {
  const words = name.replace(/[^a-zA-Z0-9\s]/g, " ").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "TI";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export default async function NotFound() {
  const [categories, brands, site] = await Promise.all([
    getCategories(),
    getBrands(),
    getSiteConfig(),
  ]);

  const primaryCategories = categories.filter((c) => c.isPrimary).slice(0, 6);
  const featuredBrands = brands.slice(0, 14);

  return (
    <div className="nf5-shell">
      <div className="container nf5-container">
        {/* 1. Dark Navy Split 404 Hero */}
        <section className="nf5-hero" aria-labelledby="nf5-title">
          <div className="nf5-hero-copy">
            <h1 id="nf5-title">
              🎯 Part Not Found
            </h1>
            <p className="nf5-hero-lede">
              Looks like this part took a detour! 🛤️ The URL may have taken a wrong turn or maybe it's
              hiding. Don't worry — use the search below to track it down by OEM part number, NSN, or CAGE
              code, or jump into our categories and brands to find your component faster.
            </p>

            <div className="nf5-search-wrap">
              <GlobalSearch />
            </div>

            <div className="nf5-hero-actions">
              <Link href="/parts" className="nf5-btn-white">
                Browse All Parts <Icon name="arrow-right" size={16} />
              </Link>
              <Link href="/contact" className="nf5-btn-dark">
                <Icon name="mail" size={16} /> Contact Sourcing Desk
              </Link>
              <a
                href={site.contact.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="nf5-btn-green"
              >
                <Icon name="message-circle" size={16} /> WhatsApp Parts Desk
              </a>
            </div>

            <Link href="/" className="nf5-back-home">
              &larr; Back Home
            </Link>
          </div>

          <div className="nf5-hero-visual" aria-hidden="true">
            <span className="nf5-float-pill nf5-float-top">
              <Icon name="shield-check" size={14} /> Part-Number-Led Sourcing
            </span>
            <div className="nf4-404-box">
              <div className="nf4-404-num">404</div>
              <span className="nf4-404-tag">PAGE NOT FOUND</span>
            </div>
            <span className="nf5-float-pill nf5-float-bottom">
              <Icon name="globe" size={14} /> Houston Global Sourcing Desk
            </span>
          </div>
        </section>

        {/* 2. Browse Component Categories */}
        <section className="nf5-section">
          <div className="nf5-section-head">
            <div className="nf5-head-left">
              <span className="nf5-head-icon"><Icon name="layers" size={18} /></span>
              <div>
                <h2>Browse Component Categories</h2>
                <p>Jump directly into our gas turbine and industrial equipment divisions.</p>
              </div>
            </div>
            <Link href="/categories" className="nf5-head-link">
              View All Categories &rarr;
            </Link>
          </div>

          <div className="nf5-cat-grid">
            {primaryCategories.map((cat) => (
              <Link key={cat.slug} href={`/categories/${cat.slug}`} className="nf5-cat-card">
                <div className="nf5-cat-top">
                  <span className="nf5-cat-icon">
                    <Icon name={cat.icon ?? "package"} size={18} />
                  </span>
                  <span className="nf5-cat-pill">Industrial Spares</span>
                </div>
                <h3>{cat.name}</h3>
                <p>{cat.description}</p>
                <span className="nf5-cat-foot">
                  Explore {cat.name} <Icon name="arrow-right" size={14} />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* 3. OEM Brands We Support */}
        <section className="nf5-section">
          <div className="nf5-section-head">
            <div className="nf5-head-left">
              <span className="nf5-head-icon"><Icon name="factory" size={18} /></span>
              <div>
                <h2>OEM Brands We Support</h2>
                <p>Select a manufacturer below to browse verified references and request a quote.</p>
              </div>
            </div>
            <Link href="/brands" className="nf5-head-link">
              All {brands.length} Brands &rarr;
            </Link>
          </div>

          <div className="nf5-brand-grid">
            {featuredBrands.map((brand) => (
              <Link key={brand.slug} href={`/brands/${brand.slug}`} className="nf5-brand-card">
                <span className="nf5-brand-code">{brandCode(brand.name)}</span>
                <strong>{brand.name}</strong>
                <span>{brand.group || "OEM Reference"}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
