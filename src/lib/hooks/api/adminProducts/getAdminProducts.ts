"use client";

import {
  keepPreviousData,
  useQuery,
  type UseQueryOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError, type QueryParamValue } from "@/lib/api/client";
import { adminProductKeys } from "@/lib/hooks/api/adminProducts/keys";
import type {
  AdminProductListParams,
  AdminProductListResponse,
} from "@/lib/types/adminProductTypes";

async function fetchAdminProducts(
  params: AdminProductListParams,
): Promise<AdminProductListResponse> {
  return apiFetch<AdminProductListResponse>("/api/v1/admin/products", {
    method: "GET",
    scope: "admin",
    query: params as Record<string, QueryParamValue>,
  });
}

export function useGetAdminProducts(
  params: AdminProductListParams = {},
  options?: Omit<
    UseQueryOptions<AdminProductListResponse, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<AdminProductListResponse, ApiError>({
    ...options,
    queryKey: adminProductKeys.list(params),
    queryFn: () => fetchAdminProducts(params),
    placeholderData: keepPreviousData,
  });
}
