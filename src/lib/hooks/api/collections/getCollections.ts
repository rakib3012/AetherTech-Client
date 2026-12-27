"use client";

import {
  keepPreviousData,
  useQuery,
  type UseQueryOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError, type QueryParamValue } from "@/lib/api/client";
import { collectionKeys } from "@/lib/hooks/api/collections/keys";
import type {
  AdminCollectionListParams,
  AdminCollectionListResponse,
} from "@/lib/types/collectionTypes";

async function fetchCollections(
  params: AdminCollectionListParams,
): Promise<AdminCollectionListResponse> {
  return apiFetch<AdminCollectionListResponse>("/api/v1/admin/collections", {
    method: "GET",
    scope: "admin",
    query: params as Record<string, QueryParamValue>,
  });
}

export function useGetCollections(
  params: AdminCollectionListParams = {},
  options?: Omit<
    UseQueryOptions<AdminCollectionListResponse, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<AdminCollectionListResponse, ApiError>({
    ...options,
    queryKey: collectionKeys.list(params),
    queryFn: () => fetchCollections(params),
    placeholderData: keepPreviousData,
  });
}
