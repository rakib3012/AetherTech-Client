import type { components } from "@/lib/api/schema";

export type AdminProduct = components["schemas"]["ProductResponse"];
export type AdminProductListResponse = components["schemas"]["ProductListResponse"];
export type AdminProductCreatePayload = components["schemas"]["ProductCreateRequest"];
export type AdminProductUpdatePayload = components["schemas"]["ProductUpdateRequest"];
export type AdminProductSeo = components["schemas"]["ProductSeoSchema"];

export type AdminProductVariant = components["schemas"]["ProductVariantResponse"];
export type AdminProductVariantCreatePayload =
  components["schemas"]["ProductVariantCreateRequest"];
export type AdminProductVariantUpdatePayload =
  components["schemas"]["ProductVariantUpdateRequest"];

export type AdminProductImage = components["schemas"]["ProductImageResponse"];
export type AdminProductImageReorderPayload =
  components["schemas"]["ProductImageReorderRequest"];

export type AdminMessageResponse = components["schemas"]["MessageResponse"];

export type CatalogCategory = components["schemas"]["CategoryResponse"];
export type CatalogCategoryListResponse = components["schemas"]["CategoryListResponse"];
export type PublicCategoryTreeNode = components["schemas"]["CategoryTreeNodeResponse"];
export type CatalogBrand = components["schemas"]["BrandResponse"];
export type CatalogBrandListResponse = components["schemas"]["BrandListResponse"];
export type CatalogAttributeDef = components["schemas"]["AttributeDefResponse"];
export type CatalogAttributeDefListResponse =
  components["schemas"]["AttributeDefListResponse"];

export type CatalogLookupItem = Pick<CatalogCategory, "id" | "name">;

export interface AdminProductListParams {
  page?: number;
  page_size?: number;
  search?: string;
  category_id?: number;
  brand_id?: number;
  is_active?: boolean | "all";
  product_type?: "single" | "variable" | "all";
}

export interface UpdateAdminProductVariables {
  productId: number;
  payload: AdminProductUpdatePayload;
}

export interface CreateVariantVariables {
  productId: number;
  payload: AdminProductVariantCreatePayload;
}

export interface UpdateVariantVariables {
  productId: number;
  variantId: number;
  payload: AdminProductVariantUpdatePayload;
}

export interface DeleteVariantVariables {
  productId: number;
  variantId: number;
}

export interface UploadProductImageVariables {
  productId: number;
  file: File;
}

export interface ReorderProductImagesVariables {
  productId: number;
  imageIds: number[];
}

export interface DeleteProductImageVariables {
  productId: number;
  imageId: number;
}
