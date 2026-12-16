import Link from "next/link";
import { JsonLd } from "@/components/seo/JsonLd";

export type Crumb = { label: string; href?: string };
export function Breadcrumbs({ items, siteDomain }: { items: Crumb[]; siteDomain: string }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      ...(item.href ? { item: `${siteDomain}${item.href}` } : {}),
    })),
  };
  return (
    <>
      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <ol>
          {items.map((item, index) => (
            <li key={`${item.label}-${index}`}>
              {index > 0 && <span className="crumb-separator">/</span>}
              {item.href && index < items.length - 1 ? <Link href={item.href}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd data={schema} />
    </>
  );
}
