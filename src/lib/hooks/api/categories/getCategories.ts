"use client";

import {
  keepPreviousData,
  useQuery,
  type UseQueryOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError, type QueryParamValue } from "@/lib/api/client";
import { categoryKeys } from "@/lib/hooks/api/categories/keys";
import type {
  CategoryListParams,
  CategoryListResponse,
} from "@/lib/types/catalogAdminTypes";

async function fetchCategories(
  params: CategoryListParams,
): Promise<CategoryListResponse> {
  return apiFetch<CategoryListResponse>("/api/v1/admin/categories", {
    method: "GET",
    scope: "admin",
    query: params as Record<string, QueryParamValue>,
  });
}

export function useCategories(
  params: CategoryListParams = {},
  options?: Omit<
    UseQueryOptions<CategoryListResponse, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<CategoryListResponse, ApiError>({
    ...options,
    queryKey: categoryKeys.list(params),
    queryFn: () => fetchCategories(params),
    placeholderData: keepPreviousData,
  });
}
