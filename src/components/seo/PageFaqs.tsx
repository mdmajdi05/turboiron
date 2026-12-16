import { FaqAccordion } from "@/components/seo/FaqAccordion";
import type { FAQ } from "@/types";

export function PageFaqs({ items, title = "FAQs", id }: { items: FAQ[]; title?: string; id?: string }) {
  return <section className="section"><div className="section-heading"><div><span className="eyebrow">FAQs</span><h2>{title}</h2></div></div><FaqAccordion items={items} idPrefix={id ?? "page-faq"}/></section>;
}
