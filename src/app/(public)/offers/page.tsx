import type { Metadata } from "next";

import { ProductListingComponent, parseProductListParams } from "@/Components/StorefrontComponents/ProductListingComponent";
import {
  getPublicAttributes,
  getPublicBrands,
  getPublicCategories,
  getPublicProducts,
} from "@/lib/api/server/storefront";
import { storefrontMetadata } from "@/lib/seo/storefrontMetadata";
import type { StorefrontSearchParams } from "@/lib/types/storefrontTypes";

export const revalidate = 300;

export const metadata: Metadata = storefrontMetadata({
  title: "Offers on electronics",
  description: "Browse current offers on tech and electronics at AetherTech.",
  path: "/offers",
});

export default async function OffersPage({
  searchParams,
}: {
  searchParams: Promise<StorefrontSearchParams>;
}) {
  const query = await searchParams;
  const params = parseProductListParams(query, { offer: true });
  const [data, categoryData, brandResult, attributes] = await Promise.all([
    getPublicProducts(params),
    getPublicCategories(),
    getPublicBrands({ page: 1, page_size: 100 }),
    params.category_id
      ? getPublicAttributes({
          page: 1,
          page_size: 100,
          category_id: params.category_id,
          is_filterable: true,
        })
      : Promise.resolve([]),
  ]);

  return (
    <ProductListingComponent
      title="Offers"
      description="Shop products currently available with an offer price."
      basePath="/offers"
      data={data}
      params={params}
      searchParams={query}
      categories={categoryData ?? []}
      brands={brandResult.items}
      attributes={attributes}
      breadcrumbs={[{ label: "Offers" }]}
      lockOffer
    />
  );
}
