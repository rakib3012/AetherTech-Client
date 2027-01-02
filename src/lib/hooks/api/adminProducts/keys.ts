import type { AdminProductListParams } from "@/lib/types/adminProductTypes";

export const adminProductKeys = {
  all: ["adminProducts"] as const,
  lists: () => [...adminProductKeys.all, "list"] as const,
  list: (params: AdminProductListParams) => [...adminProductKeys.lists(), params] as const,
  details: () => [...adminProductKeys.all, "detail"] as const,
  detail: (productId: number) => [...adminProductKeys.details(), productId] as const,
  create: () => [...adminProductKeys.all, "create"] as const,
  update: () => [...adminProductKeys.all, "update"] as const,
  remove: () => [...adminProductKeys.all, "remove"] as const,
  variantCreate: () => [...adminProductKeys.all, "variant", "create"] as const,
  variantUpdate: () => [...adminProductKeys.all, "variant", "update"] as const,
  variantRemove: () => [...adminProductKeys.all, "variant", "remove"] as const,
  imageUpload: () => [...adminProductKeys.all, "image", "upload"] as const,
  imageReorder: () => [...adminProductKeys.all, "image", "reorder"] as const,
  imageRemove: () => [...adminProductKeys.all, "image", "remove"] as const,
  catalogCategories: () => [...adminProductKeys.all, "catalog", "categories"] as const,
  catalogBrands: () => [...adminProductKeys.all, "catalog", "brands"] as const,
  publicCatalogCategories: () =>
    [...adminProductKeys.all, "publicCatalog", "categories"] as const,
  publicCatalogBrands: () =>
    [...adminProductKeys.all, "publicCatalog", "brands"] as const,
  categoryAttributes: (categoryId: number) =>
    [...adminProductKeys.all, "catalog", "attributes", categoryId] as const,
};
