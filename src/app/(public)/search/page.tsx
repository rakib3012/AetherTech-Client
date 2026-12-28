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

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<StorefrontSearchParams>;
}): Promise<Metadata> {
  const query = await searchParams;
  const value = query.q;
  const search = (Array.isArray(value) ? value[0] : value)?.trim();
  const title = search ? `${search} — Search results` : "Search electronics";
  return storefrontMetadata({
    title,
    description: "Search the AetherTech electronics catalog.",
    path: "/search",
  });
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<StorefrontSearchParams>;
}) {
  const query = await searchParams;
  const queryValue = query.q;
  const searchValue = (Array.isArray(queryValue) ? queryValue[0] : queryValue)?.trim() ?? "";
  const params = parseProductListParams(query, { search: searchValue || undefined });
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
      title={searchValue ? `Search results: ${searchValue}` : "Search results"}
      description="Find products across the AetherTech catalog."
      basePath="/search"
      data={data}
      params={params}
      searchParams={query}
      categories={categoryData ?? []}
      brands={brandResult.items}
      attributes={attributes}
      breadcrumbs={[{ label: "Search results" }]}
      searchField="q"
      searchValue={searchValue}
    />
  );
}
