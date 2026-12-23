import type { Metadata } from "next";

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
  openGraphType?: "website" | "article";
};

export function cleanText(value: string, maximum: number) {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= maximum) return normalized;
  const clipped = normalized.slice(0, maximum - 1);
  const boundary = clipped.lastIndexOf(" ");
  return `${(boundary > maximum * 0.65 ? clipped.slice(0, boundary) : clipped).trim()}…`;
}

export function createPageMetadata({ title, description, path, noindex = false, openGraphType = "website" }: PageMetadataInput): Metadata {
  const safeTitle = cleanText(title.replace(/\s*\|\s*TurboIron$/i, ""), 48);
  const safeDescription = cleanText(description, 160);
  const canonicalPath = (() => {
    const [pathname] = path.split(/[?#]/, 1);
    const normalized = pathname === "/" ? "/" : `/${pathname.replace(/^\/+|\/+$/g, "")}`;
    return normalized;
  })();
  return {
    title: safeTitle,
    description: safeDescription,
    alternates: { canonical: canonicalPath },
    robots: noindex
      ? {
          index: false,
          follow: true,
          googleBot: { index: false, follow: true },
        }
      : {
          index: true,
          follow: true,
          "max-image-preview": "large",
          "max-snippet": -1,
          "max-video-preview": -1,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
    openGraph: {
      type: openGraphType,
      title: `${safeTitle} | TurboIron`,
      description: safeDescription,
      url: canonicalPath,
      siteName: "TurboIron",
      images: [{ url: "/images/og-default.png", width: 1200, height: 630, alt: "TurboIron gas turbine and industrial spare-parts sourcing" }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${safeTitle} | TurboIron`,
      description: safeDescription,
      images: ["/images/og-default.png"],
    },
  };
}
