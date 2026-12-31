import { cache } from "react";

import { getInternalApiUrl } from "@/lib/api/env";
import type {
  AutomaticProductGroup,
  CollectionProductListParams,
  ProductAutocompleteParams,
  ProductAutocompleteResponse,
  ProductFeedResponse,
  ProductListParams,
  ProductListResponse,
  PublicProductDetail,
  PublicAttribute,
  PublicAttributeList,
  PublicAttributeListParams,
  PublicBrand,
  PublicBrandList,
  PublicBrandListParams,
  PublicCategory,
  PublicCategoryNode,
  PublicCollection,
  PublicCollectionDetail,
  PublicCollectionListParams,
} from "@/lib/types/storefrontTypes";

export const STOREFRONT_REVALIDATE_SECONDS = 300;
export const STOREFRONT_TAGS = {
  products: "storefront-products",
  collections: "storefront-collections",
  categories: "storefront-categories",
  brands: "storefront-brands",
  attributes: "storefront-attributes",
} as const;

type QueryValue = string | number | boolean | string[] | null | undefined;

function buildQuery(query?: Record<string, QueryValue>): string {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value === undefined || value === null || value === "") {
      continue;
    }
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item) searchParams.append(key, item);
      }
    } else {
      searchParams.set(key, String(value));
    }
  }
  return searchParams.toString();
}

async function storefrontFetch<T>(
  path: string,
  query?: Record<string, QueryValue>,
  tag: string = STOREFRONT_TAGS.products,
): Promise<T | null> {
  const queryString = buildQuery(query);
  const url = new URL(`${getInternalApiUrl()}/api/v1${path}`);
  if (queryString) url.search = queryString;

  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    next: {
      revalidate: STOREFRONT_REVALIDATE_SECONDS,
      tags: [tag],
    },
  });

  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Storefront request failed.");
  return (await response.json()) as T;
}

export async function getPublicProducts(
  params: ProductListParams = {},
): Promise<ProductListResponse> {
  const result = await storefrontFetch<ProductListResponse>(
    "/products",
    params,
    STOREFRONT_TAGS.products,
  );
  if (!result) throw new Error("Storefront product list was not available.");
  return result;
}

export const getPublicProductDetail = cache(
  async (slug: string): Promise<PublicProductDetail | null> =>
    storefrontFetch<PublicProductDetail>(
      `/products/${encodeURIComponent(slug)}`,
      undefined,
      STOREFRONT_TAGS.products,
    ),
);

export async function getPublicCollectionProducts(
  slug: string,
  params: CollectionProductListParams = {},
): Promise<ProductListResponse> {
  const result = await storefrontFetch<ProductListResponse>(
    `/collections/${encodeURIComponent(slug)}/products`,
    params,
    STOREFRONT_TAGS.products,
  );
  if (!result) throw new Error("Storefront collection products were not available.");
  return result;
}

export async function getPublicCollections(
  params: PublicCollectionListParams = {},
): Promise<PublicCollection[]> {
  const result = await storefrontFetch<PublicCollection[]>(
    "/collections",
    params,
    STOREFRONT_TAGS.collections,
  );
  if (!result) throw new Error("Storefront collections were not available.");
  return result;
}

export const getPublicCollection = cache(
  async (slug: string): Promise<PublicCollectionDetail | null> =>
    storefrontFetch<PublicCollectionDetail>(
      `/collections/${encodeURIComponent(slug)}`,
      undefined,
      STOREFRONT_TAGS.collections,
    ),
);

export async function getAutomaticProductGroup(
  group: "offers" | "new-arrivals" | "best-selling",
  params: { page?: number; page_size?: number } = {},
): Promise<AutomaticProductGroup> {
  const result = await storefrontFetch<AutomaticProductGroup>(
    `/collections/groups/${group}`,
    params,
    STOREFRONT_TAGS.products,
  );
  if (!result) throw new Error("Storefront product group was not available.");
  return result;
}

export const getPublicCategories = cache(
  async (): Promise<PublicCategoryNode[] | null> =>
    storefrontFetch<PublicCategoryNode[]>(
      "/categories",
      undefined,
      STOREFRONT_TAGS.categories,
    ),
);

export const getPublicCategory = cache(
  async (slug: string): Promise<PublicCategory | null> =>
    storefrontFetch<PublicCategory>(
      `/categories/${encodeURIComponent(slug)}`,
      undefined,
      STOREFRONT_TAGS.categories,
    ),
);

export async function getPublicAttributes(
  params: PublicAttributeListParams = {},
): Promise<PublicAttribute[]> {
  const result = await storefrontFetch<PublicAttributeList>(
    "/attributes",
    params,
    STOREFRONT_TAGS.attributes,
  );
  if (!result) throw new Error("Storefront attributes were not available.");
  return result.items;
}

export async function getPublicBrands(
  params: PublicBrandListParams = {},
): Promise<PublicBrandList> {
  const result = await storefrontFetch<PublicBrandList>(
    "/brands",
    params,
    STOREFRONT_TAGS.brands,
  );
  if (!result) throw new Error("Storefront brands were not available.");
  return result;
}

export const getPublicBrand = cache(
  async (slug: string): Promise<PublicBrand | null> =>
    storefrontFetch<PublicBrand>(
      `/brands/${encodeURIComponent(slug)}`,
      undefined,
      STOREFRONT_TAGS.brands,
    ),
);

export async function getPublicProductFeed(): Promise<ProductFeedResponse> {
  const result = await storefrontFetch<ProductFeedResponse>(
    "/catalog/feed",
    undefined,
    STOREFRONT_TAGS.products,
  );
  if (!result) throw new Error("Storefront product feed was not available.");
  return result;
}

export type { ProductAutocompleteParams, ProductAutocompleteResponse };
