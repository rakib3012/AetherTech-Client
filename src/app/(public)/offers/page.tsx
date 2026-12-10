import type { Metadata } from "next";

import { ProductListingComponent, parseProductListParams } from "@/Components/StorefrontComponents/ProductListingComponent";
import {
  getPublicAttributes,
  getPublicBrands,
  getPublicCategories,
  getPublicProducts,
} from "@/lib/api/server/storefront";
import { en } from "@/lib/i18n/en";
import { storefrontMetadata } from "@/lib/seo/storefrontMetadata";
import type { StorefrontSearchParams } from "@/lib/types/storefrontTypes";

export const revalidate = 300;

export const metadata: Metadata = storefrontMetadata({
  title: en.seo.offersTitle,
  description: en.seo.offersDescription,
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
      title={en.catalog.offersTitle}
      description={en.catalog.offersDescription}
      basePath="/offers"
      data={data}
      params={params}
      searchParams={query}
      categories={categoryData ?? []}
      brands={brandResult.items}
      attributes={attributes}
      breadcrumbs={[{ label: en.catalog.offersTitle }]}
      lockOffer
    />
  );
}
