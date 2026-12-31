import { getSiteUrl } from "@/lib/api/env";
import { getPublicProductFeed } from "@/lib/api/server/storefront";
import { buildFacebookCatalogCsv } from "@/lib/feeds/productFeeds";

export const revalidate = 300;

export async function GET(): Promise<Response> {
  const [feed, siteUrl] = await Promise.all([
    getPublicProductFeed(),
    Promise.resolve(getSiteUrl()),
  ]);
  const csv = buildFacebookCatalogCsv(feed.items, siteUrl);

  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'inline; filename="facebook-catalog.csv"',
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
