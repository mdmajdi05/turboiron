import { redirect } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };

/** Preserve legacy product links while keeping /parts/[slug] canonical. */
export default async function LegacyProductDetailPage({ params }: Props): Promise<never> {
  const { slug } = await params;
  redirect(`/parts/${encodeURIComponent(slug)}`);
}
