"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { adminProductKeys } from "@/lib/hooks/api/adminProducts/keys";
import type {
  CatalogAttributeDefListResponse,
  CatalogBrandListResponse,
  CatalogCategoryListResponse,
  CatalogLookupItem,
  PublicCategoryTreeNode,
} from "@/lib/types/adminProductTypes";

function flattenPublicCategories(
  nodes: PublicCategoryTreeNode[],
): CatalogLookupItem[] {
  const result: CatalogLookupItem[] = [];
  for (const node of nodes) {
    result.push({ id: node.id, name: node.name });
    if (node.children && node.children.length > 0) {
      result.push(...flattenPublicCategories(node.children));
    }
  }
  return result;
}

async function fetchCatalogCategories(): Promise<CatalogCategoryListResponse> {
  return apiFetch<CatalogCategoryListResponse>("/api/v1/admin/categories", {
    method: "GET",
    scope: "admin",
    query: { page: 1, page_size: 100 },
  });
}

async function fetchPublicCatalogCategories(): Promise<CatalogLookupItem[]> {
  const tree = await apiFetch<PublicCategoryTreeNode[]>("/api/v1/categories", {
    method: "GET",
  });
  return flattenPublicCategories(tree);
}

async function fetchCatalogBrands(): Promise<CatalogBrandListResponse> {
  return apiFetch<CatalogBrandListResponse>("/api/v1/admin/brands", {
    method: "GET",
    scope: "admin",
    query: { page: 1, page_size: 100 },
  });
}

async function fetchPublicCatalogBrands(): Promise<CatalogBrandListResponse> {
  return apiFetch<CatalogBrandListResponse>("/api/v1/brands", {
    method: "GET",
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

export function useGetPublicCatalogCategories(
  options?: Omit<
    UseQueryOptions<CatalogLookupItem[], ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<CatalogLookupItem[], ApiError>({
    ...options,
    queryKey: adminProductKeys.publicCatalogCategories(),
    queryFn: fetchPublicCatalogCategories,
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

export function useGetPublicCatalogBrands(
  options?: Omit<
    UseQueryOptions<CatalogBrandListResponse, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<CatalogBrandListResponse, ApiError>({
    ...options,
    queryKey: adminProductKeys.publicCatalogBrands(),
    queryFn: fetchPublicCatalogBrands,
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
