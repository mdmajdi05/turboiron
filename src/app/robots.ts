import type { MetadataRoute } from "next";
import { getSiteConfig } from "@/lib/data";

export const revalidate = 3600;

export default async function robots(): Promise<MetadataRoute.Robots> {
  const site = await getSiteConfig();
  const domain = site.domain.replace(/\/+$/, "");
  const privatePaths = [
    "/api/",
    "/data/",
    "/seo-details",
    "/seo-details/",
  ];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: privatePaths,
      },
      {
        userAgent: [
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "ClaudeBot",
          "PerplexityBot",
          "Google-Extended",
          "CCBot",
          "anthropic-ai",
          "Applebot-Extended",
        ],
        allow: "/",
        disallow: privatePaths,
      },
    ],
    sitemap: `${domain}/sitemap-index.xml`,
    host: domain,
  };
}
