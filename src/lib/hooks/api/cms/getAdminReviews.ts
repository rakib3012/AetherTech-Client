"use client";

import {
  keepPreviousData,
  useQuery,
  type UseQueryOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError, type QueryParamValue } from "@/lib/api/client";
import { cmsKeys } from "@/lib/hooks/api/cms/keys";
import type {
  AdminReviewListParams,
  AdminReviewListResponse,
} from "@/lib/types/cmsTypes";

async function fetchAdminReviews(
  params: AdminReviewListParams,
): Promise<AdminReviewListResponse> {
  return apiFetch<AdminReviewListResponse>("/api/v1/admin/cms/reviews", {
    method: "GET",
    scope: "admin",
    query: params as Record<string, QueryParamValue>,
  });
}

export function useGetAdminReviews(
  params: AdminReviewListParams = {},
  options?: Omit<
    UseQueryOptions<AdminReviewListResponse, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<AdminReviewListResponse, ApiError>({
    ...options,
    queryKey: cmsKeys.adminReviewList(params),
    queryFn: () => fetchAdminReviews(params),
    placeholderData: keepPreviousData,
  });
}
