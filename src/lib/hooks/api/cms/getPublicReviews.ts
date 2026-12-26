"use client";

import {
  keepPreviousData,
  useQuery,
  type UseQueryOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError, type QueryParamValue } from "@/lib/api/client";
import { cmsKeys } from "@/lib/hooks/api/cms/keys";
import type {
  PublicReviewListParams,
  PublicReviewListResponse,
} from "@/lib/types/cmsTypes";

async function fetchPublicReviews(
  params: PublicReviewListParams,
): Promise<PublicReviewListResponse> {
  return apiFetch<PublicReviewListResponse>("/api/v1/reviews", {
    method: "GET",
    scope: "customer",
    query: params as Record<string, QueryParamValue>,
  });
}

export function useGetPublicReviews(
  params: PublicReviewListParams = {},
  options?: Omit<
    UseQueryOptions<PublicReviewListResponse, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<PublicReviewListResponse, ApiError>({
    ...options,
    queryKey: cmsKeys.publicReviewList(params),
    queryFn: () => fetchPublicReviews(params),
    placeholderData: keepPreviousData,
  });
}
