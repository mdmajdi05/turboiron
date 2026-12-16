import { getLlmsContent } from "@/lib/data";

export const dynamic = "force-static";

export async function GET() {
  const content = await getLlmsContent();
  return new Response(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
