import type { components, paths } from "@/lib/api/schema";

export type Category = components["schemas"]["CategoryResponse"];
export type CategoryListResponse = components["schemas"]["CategoryListResponse"];
export type CategoryCreatePayload = components["schemas"]["CategoryCreateRequest"];
export type CategoryUpdatePayload = components["schemas"]["CategoryUpdateRequest"];
export type CategoryListParams = NonNullable<
  paths["/api/v1/admin/categories"]["get"]["parameters"]["query"]
>;

export interface UpdateCategoryVariables {
  categoryId: number;
  payload: CategoryUpdatePayload;
}

export type Brand = components["schemas"]["BrandResponse"];
export type BrandListResponse = components["schemas"]["BrandListResponse"];
export type BrandCreatePayload = components["schemas"]["BrandCreateRequest"];
export type BrandUpdatePayload = components["schemas"]["BrandUpdateRequest"];
export type BrandListParams = NonNullable<
  paths["/api/v1/admin/brands"]["get"]["parameters"]["query"]
>;

export interface UpdateBrandVariables {
  brandId: number;
  payload: BrandUpdatePayload;
}

export type AttributeDef = components["schemas"]["AttributeDefResponse"];
export type AttributeDefListResponse =
  components["schemas"]["AttributeDefListResponse"];
export type AttributeDefCreatePayload =
  components["schemas"]["AttributeDefCreateRequest"];
export type AttributeDefUpdatePayload =
  components["schemas"]["AttributeDefUpdateRequest"];
export type AttributeType = AttributeDef["type"];
export type AttributeListParams = NonNullable<
  paths["/api/v1/admin/attributes"]["get"]["parameters"]["query"]
>;

export interface UpdateAttributeVariables {
  attributeId: number;
  payload: AttributeDefUpdatePayload;
}

export type CatalogMessageResponse = components["schemas"]["MessageResponse"];
