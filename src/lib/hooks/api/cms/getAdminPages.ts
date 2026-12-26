"use client";

import {
  keepPreviousData,
  useQuery,
  type UseQueryOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError, type QueryParamValue } from "@/lib/api/client";
import { cmsKeys } from "@/lib/hooks/api/cms/keys";
import type {
  AdminPageListParams,
  CmsPageListResponse,
} from "@/lib/types/cmsTypes";

async function fetchAdminPages(
  params: AdminPageListParams,
): Promise<CmsPageListResponse> {
  return apiFetch<CmsPageListResponse>("/api/v1/admin/cms/pages", {
    method: "GET",
    scope: "admin",
    query: params as Record<string, QueryParamValue>,
  });
}

export function useGetAdminPages(
  params: AdminPageListParams = {},
  options?: Omit<
    UseQueryOptions<CmsPageListResponse, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<CmsPageListResponse, ApiError>({
    ...options,
    queryKey: cmsKeys.pageList(params),
    queryFn: () => fetchAdminPages(params),
    placeholderData: keepPreviousData,
  });
}
