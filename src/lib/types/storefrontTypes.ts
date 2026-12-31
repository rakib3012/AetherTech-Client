import type { components, operations } from "@/lib/api/schema";

export type ProductCard = components["schemas"]["PublicProductCardResponse"];
export type PublicProductDetail = components["schemas"]["PublicProductDetailResponse"];
export type ProductListResponse = components["schemas"]["PublicProductListResponse"];
export type ProductFeedItem = components["schemas"]["ProductFeedItem"];
export type ProductFeedResponse = components["schemas"]["ProductFeedResponse"];
export type ProductAutocompleteResponse = components["schemas"]["ProductAutocompleteResponse"];
export type PublicCollection = components["schemas"]["PublicCollectionResponse"];
export type PublicCollectionDetail = components["schemas"]["PublicCollectionDetailResponse"];
export type AutomaticProductGroup = components["schemas"]["AutomaticGroupResponse"];
export type PublicCategory = components["schemas"]["CategoryResponse"];
export type PublicCategoryNode = components["schemas"]["CategoryTreeNodeResponse"];
export type PublicBrand = components["schemas"]["BrandResponse"];
export type PublicBrandList = components["schemas"]["BrandListResponse"];
export type PublicAttribute = components["schemas"]["AttributeDefResponse"];
export type PublicAttributeList = components["schemas"]["AttributeDefListResponse"];

export type ProductListParams = NonNullable<
  operations["list_public_products_api_v1_products_get"]["parameters"]["query"]
>;
export type CollectionProductListParams = NonNullable<
  operations["list_public_collection_products_api_v1_collections__slug__products_get"]["parameters"]["query"]
>;
export type PublicCollectionListParams = NonNullable<
  operations["list_public_collections_api_v1_collections_get"]["parameters"]["query"]
>;
export type PublicBrandListParams = NonNullable<
  operations["list_public_brands_api_v1_brands_get"]["parameters"]["query"]
>;
export type PublicAttributeListParams = NonNullable<
  operations["list_public_attributes_api_v1_attributes_get"]["parameters"]["query"]
>;
export type ProductAutocompleteParams = NonNullable<
  operations["autocomplete_public_products_api_v1_products_search_get"]["parameters"]["query"]
>;

export type StorefrontSearchParams = Record<string, string | string[] | undefined>;
