"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { adminProductKeys } from "@/lib/hooks/api/adminProducts/keys";
import type {
  CatalogAttributeDefListResponse,
  CatalogBrandListResponse,
  CatalogCategoryListResponse,
} from "@/lib/types/adminProductTypes";

async function fetchCatalogCategories(): Promise<CatalogCategoryListResponse> {
  return apiFetch<CatalogCategoryListResponse>("/api/v1/admin/categories", {
    method: "GET",
    scope: "admin",
    query: { page: 1, page_size: 100 },
  });
}

async function fetchCatalogBrands(): Promise<CatalogBrandListResponse> {
  return apiFetch<CatalogBrandListResponse>("/api/v1/admin/brands", {
    method: "GET",
    scope: "admin",
    query: { page: 1, page_size: 100 },
  });
}

async function fetchCategoryAttributes(
  categoryId: number,
): Promise<CatalogAttributeDefListResponse> {
  return apiFetch<CatalogAttributeDefListResponse>("/api/v1/admin/attributes", {
    method: "GET",
    scope: "admin",
    query: { page: 1, page_size: 100, category_id: categoryId },
  });
}

export function useGetCatalogCategories(
  options?: Omit<
    UseQueryOptions<CatalogCategoryListResponse, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<CatalogCategoryListResponse, ApiError>({
    ...options,
    queryKey: adminProductKeys.catalogCategories(),
    queryFn: fetchCatalogCategories,
  });
}

export function useGetCatalogBrands(
  options?: Omit<
    UseQueryOptions<CatalogBrandListResponse, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<CatalogBrandListResponse, ApiError>({
    ...options,
    queryKey: adminProductKeys.catalogBrands(),
    queryFn: fetchCatalogBrands,
  });
}

export function useGetCategoryAttributes(
  categoryId: number,
  options?: Omit<
    UseQueryOptions<CatalogAttributeDefListResponse, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<CatalogAttributeDefListResponse, ApiError>({
    ...options,
    queryKey: adminProductKeys.categoryAttributes(categoryId),
    queryFn: () => fetchCategoryAttributes(categoryId),
    enabled: categoryId > 0 && (options?.enabled ?? true),
  });
}
