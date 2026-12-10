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

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<StorefrontSearchParams>;
}): Promise<Metadata> {
  const query = await searchParams;
  const value = query.q;
  const search = (Array.isArray(value) ? value[0] : value)?.trim();
  const title = search ? en.seo.searchResultsTitle(search) : en.seo.searchTitle;
  return storefrontMetadata({
    title,
    description: en.seo.searchDescription,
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
      title={
        searchValue ? en.catalog.searchResultsHeading(searchValue) : en.catalog.searchTitle
      }
      description={en.catalog.searchDescription}
      basePath="/search"
      data={data}
      params={params}
      searchParams={query}
      categories={categoryData ?? []}
      brands={brandResult.items}
      attributes={attributes}
      breadcrumbs={[{ label: en.catalog.searchTitle }]}
      searchField="q"
      searchValue={searchValue}
    />
  );
}
