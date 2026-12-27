"use client";

import {
  keepPreviousData,
  useQuery,
  type UseQueryOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError, type QueryParamValue } from "@/lib/api/client";
import { brandKeys } from "@/lib/hooks/api/brands/keys";
import type {
  BrandListParams,
  BrandListResponse,
} from "@/lib/types/catalogAdminTypes";

async function fetchBrands(params: BrandListParams): Promise<BrandListResponse> {
  return apiFetch<BrandListResponse>("/api/v1/admin/brands", {
    method: "GET",
    scope: "admin",
    query: params as Record<string, QueryParamValue>,
  });
}

export function useBrands(
  params: BrandListParams = {},
  options?: Omit<
    UseQueryOptions<BrandListResponse, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<BrandListResponse, ApiError>({
    ...options,
    queryKey: brandKeys.list(params),
    queryFn: () => fetchBrands(params),
    placeholderData: keepPreviousData,
  });
}
