"use client";

import {
  keepPreviousData,
  useQuery,
  type UseQueryOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError, type QueryParamValue } from "@/lib/api/client";
import { cmsKeys } from "@/lib/hooks/api/cms/keys";
import type {
  AdminBannerListParams,
  BannerListResponse,
} from "@/lib/types/cmsTypes";

async function fetchAdminBanners(
  params: AdminBannerListParams,
): Promise<BannerListResponse> {
  return apiFetch<BannerListResponse>("/api/v1/admin/cms/banners", {
    method: "GET",
    scope: "admin",
    query: params as Record<string, QueryParamValue>,
  });
}

export function useGetAdminBanners(
  params: AdminBannerListParams = {},
  options?: Omit<
    UseQueryOptions<BannerListResponse, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<BannerListResponse, ApiError>({
    ...options,
    queryKey: cmsKeys.bannerList(params),
    queryFn: () => fetchAdminBanners(params),
    placeholderData: keepPreviousData,
  });
}
