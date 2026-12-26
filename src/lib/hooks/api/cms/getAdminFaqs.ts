"use client";

import {
  keepPreviousData,
  useQuery,
  type UseQueryOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError, type QueryParamValue } from "@/lib/api/client";
import { cmsKeys } from "@/lib/hooks/api/cms/keys";
import type {
  AdminFaqListParams,
  FaqListResponse,
} from "@/lib/types/cmsTypes";

async function fetchAdminFaqs(
  params: AdminFaqListParams,
): Promise<FaqListResponse> {
  return apiFetch<FaqListResponse>("/api/v1/admin/cms/faqs", {
    method: "GET",
    scope: "admin",
    query: params as Record<string, QueryParamValue>,
  });
}

export function useGetAdminFaqs(
  params: AdminFaqListParams = {},
  options?: Omit<
    UseQueryOptions<FaqListResponse, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<FaqListResponse, ApiError>({
    ...options,
    queryKey: cmsKeys.faqList(params),
    queryFn: () => fetchAdminFaqs(params),
    placeholderData: keepPreviousData,
  });
}
