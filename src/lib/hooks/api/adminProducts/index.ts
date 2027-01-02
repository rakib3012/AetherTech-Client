export { adminProductKeys } from "@/lib/hooks/api/adminProducts/keys";
export { useGetAdminProducts } from "@/lib/hooks/api/adminProducts/getAdminProducts";
export { useGetAdminProduct } from "@/lib/hooks/api/adminProducts/getAdminProduct";
export { useCreateAdminProduct } from "@/lib/hooks/api/adminProducts/createAdminProduct";
export { useUpdateAdminProduct } from "@/lib/hooks/api/adminProducts/updateAdminProduct";
export { useDeleteAdminProduct } from "@/lib/hooks/api/adminProducts/deleteAdminProduct";
export {
  useCreateProductVariant,
  useUpdateProductVariant,
  useDeleteProductVariant,
} from "@/lib/hooks/api/adminProducts/variants";
export {
  useUploadProductImage,
  useReorderProductImages,
  useDeleteProductImage,
} from "@/lib/hooks/api/adminProducts/images";
export {
  useGetCatalogCategories,
  useGetCatalogBrands,
  useGetPublicCatalogCategories,
  useGetPublicCatalogBrands,
  useGetCategoryAttributes,
} from "@/lib/hooks/api/adminProducts/catalogLookups";
