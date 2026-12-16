import Image from "next/image";
import Link from "next/link";
import type { Category, FooterSitemap, SitemapItem, SiteConfig } from "@/types";
import { FooterQuoteAction } from "@/components/layout/FooterQuoteAction";
import { Icon } from "@/components/ui/Icon";

type FooterProps = {
  sitemap: FooterSitemap;
  categories: Category[];
  site: SiteConfig;
};

function uniqueLinks(items: SitemapItem[]): SitemapItem[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (!item.href || seen.has(item.href)) return false;
    seen.add(item.href);
    return true;
  });
}

export function Footer({ sitemap, categories, site }: FooterProps) {
  const companyLinks = uniqueLinks(sitemap.company);
  const catalogueLinks = uniqueLinks(sitemap.catalogue);
  const supportLinks = sitemap.support;
  const categoryLinks = [...categories]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((item) => ({ label: item.name, href: `/categories/${item.slug}` }));

  return (
    <footer className="site-footer footer-exec">
      <div className="container footer-exec-grid">
        <section className="footer-exec-brand" aria-label="About TurboIron">
          <Link href="/" className="footer-logo-link" aria-label="TurboIron home">
            <Image src="/images/turboiron-logo.png" alt="TurboIron" width={228} height={76} sizes="(max-width: 240px) 100vw, 230px" />
          </Link>
          <p className="footer-exec-desc">{site.description}</p>
          <div className="footer-exec-contact">
            <div><Icon name="map-pin" size={15} /><span>{site.contact.address}</span></div>
            <a href={`tel:${site.contact.phone.replace(/[^+0-9]/g, "")}`}><Icon name="phone" size={15} /><span>{site.contact.phone}</span></a>
            <a href={`mailto:${site.contact.salesEmail}`}><Icon name="mail" size={15} /><span>{site.contact.salesEmail}</span></a>
            <a href={site.contact.whatsappUrl} target="_blank" rel="noopener noreferrer"><Icon name="message-circle" size={15} /><span>WhatsApp Sales Desk</span></a>
          </div>
        </section>

        <nav className="footer-exec-col footer-exec-cats" aria-labelledby="footer-cat-heading">
          <h2 id="footer-cat-heading">Product Categories</h2>
          <div className="footer-exec-cats-grid">
            {categoryLinks.slice(0, 10).map((item) => (
              <Link key={item.href} href={item.href}>{item.label}</Link>
            ))}
          </div>
        </nav>

        <nav className="footer-exec-col" aria-labelledby="footer-explore-heading">
          <h2 id="footer-explore-heading">Explore</h2>
          {catalogueLinks.map((item) => (
            <Link key={item.href} href={item.href}>{item.label}</Link>
          ))}
        </nav>

        <nav className="footer-exec-col" aria-labelledby="footer-company-heading">
          <h2 id="footer-company-heading">Company &amp; Support</h2>
          {companyLinks.map((item) => (
            <Link key={item.href} href={item.href}>{item.label}</Link>
          ))}
          {supportLinks.map((item) =>
            item.label.toLowerCase().includes("request")
              ? <FooterQuoteAction key={`${item.label}-${item.href}`} label={item.label} />
              : <Link key={item.href} href={item.href}>{item.label}</Link>
          )}
          <Link href="/sitemap">HTML Sitemap</Link>
        </nav>
      </div>

      <div className="container footer-exec-bottom">
        <span>© {new Date().getFullYear()} {site.name}. All rights reserved.</span>
        <span>Manufacturer names are used for part identification only. No OEM affiliation is implied.</span>
      </div>
    </footer>
  );
}
