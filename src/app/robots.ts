import type { MetadataRoute } from "next";
import { getSiteConfig } from "@/lib/data";
export default async function robots(): Promise<MetadataRoute.Robots> {
  const site = await getSiteConfig();
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/api/", "/data/"] },
      { userAgent: ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "PerplexityBot", "Google-Extended"], allow: "/", disallow: ["/api/", "/data/"] },
    ],
    sitemap: `${site.domain}/sitemap-index.xml`,
    host: site.domain,
  };
}
