import { getSiteUrl } from "@/lib/api/env";
import { getPublicProductFeed } from "@/lib/api/server/storefront";
import { buildGoogleMerchantXml } from "@/lib/feeds/productFeeds";

export const revalidate = 300;

export async function GET(): Promise<Response> {
  const [feed, siteUrl] = await Promise.all([
    getPublicProductFeed(),
    Promise.resolve(getSiteUrl()),
  ]);
  const xml = buildGoogleMerchantXml(feed.items, siteUrl);

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
