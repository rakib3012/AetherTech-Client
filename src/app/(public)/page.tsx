import type { Metadata } from "next";

import { HomeComponent } from "@/Components/HomeComponents/HomeComponent";
import { getAutomaticProductGroup, getPublicCategories, getPublicCollections, getPublicProducts } from "@/lib/api/server/storefront";
import { en } from "@/lib/i18n/en";

export const revalidate = 300;

export const metadata: Metadata = {
  title: {
    absolute: `${en.brand.name} — ${en.brand.tagline}`,
  },
  description: en.brand.tagline,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: `${en.brand.name} — ${en.brand.tagline}`,
    description: en.brand.tagline,
    url: "/",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: `${en.brand.name} — ${en.brand.tagline}`,
    description: en.brand.tagline,
  },
};

export default async function HomePage() {
  const [categoryData, homeCollections, newArrivals, bestSelling, offers] = await Promise.all([
    getPublicCategories(),
    getPublicCollections({ home_only: true, limit: 12 }),
    getAutomaticProductGroup("new-arrivals", { page: 1, page_size: 8 }),
    getAutomaticProductGroup("best-selling", { page: 1, page_size: 8 }),
    getAutomaticProductGroup("offers", { page: 1, page_size: 8 }),
  ]);
  const collections = await Promise.all(
    homeCollections.map(async (collection) => {
      const result = await getPublicProducts({
        page: 1,
        page_size: 8,
        collection_slug: collection.slug,
      });
      return { collection, products: result.items };
    }),
  );

  return (
    <HomeComponent
      categories={categoryData ?? []}
      collections={collections}
      newArrivals={newArrivals}
      bestSelling={bestSelling}
      offers={offers}
    />
  );
}
