"use client";

import {
  keepPreviousData,
  useQuery,
  type UseQueryOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError, type QueryParamValue } from "@/lib/api/client";
import { attributeKeys } from "@/lib/hooks/api/attributes/keys";
import type {
  AttributeDefListResponse,
  AttributeListParams,
} from "@/lib/types/catalogAdminTypes";

async function fetchAttributes(
  params: AttributeListParams,
): Promise<AttributeDefListResponse> {
  return apiFetch<AttributeDefListResponse>("/api/v1/admin/attributes", {
    method: "GET",
    scope: "admin",
    query: params as Record<string, QueryParamValue>,
  });
}

export function useAttributes(
  params: AttributeListParams = {},
  options?: Omit<
    UseQueryOptions<AttributeDefListResponse, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<AttributeDefListResponse, ApiError>({
    ...options,
    queryKey: attributeKeys.list(params),
    queryFn: () => fetchAttributes(params),
    placeholderData: keepPreviousData,
  });
}
