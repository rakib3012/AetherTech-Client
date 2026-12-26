"use client";

import {
  keepPreviousData,
  useQuery,
  type UseQueryOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError, type QueryParamValue } from "@/lib/api/client";
import { couponKeys } from "@/lib/hooks/api/coupons/keys";
import type {
  CouponListParams,
  CouponListResponse,
} from "@/lib/types/couponTypes";

async function fetchCoupons(
  params: CouponListParams,
): Promise<CouponListResponse> {
  return apiFetch<CouponListResponse>("/api/v1/admin/coupons", {
    method: "GET",
    scope: "admin",
    query: params as Record<string, QueryParamValue>,
  });
}

export function useGetCoupons(
  params: CouponListParams = {},
  options?: Omit<
    UseQueryOptions<CouponListResponse, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<CouponListResponse, ApiError>({
    ...options,
    queryKey: couponKeys.list(params),
    queryFn: () => fetchCoupons(params),
    placeholderData: keepPreviousData,
  });
}
