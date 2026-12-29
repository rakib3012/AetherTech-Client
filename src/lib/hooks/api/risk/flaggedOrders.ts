"use client";

import {
  keepPreviousData,
  useQuery,
  type UseQueryOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { riskKeys } from "@/lib/hooks/api/risk/keys";
import type {
  FlaggedOrderListParams,
  FlaggedOrderListResponse,
} from "@/lib/types/riskTypes";

async function fetchFlaggedOrders(
  params: FlaggedOrderListParams,
): Promise<FlaggedOrderListResponse> {
  return apiFetch<FlaggedOrderListResponse>(
    "/api/v1/admin/risk/flagged-orders",
    {
      method: "GET",
      scope: "admin",
      query: {
        band: params.band,
        page: params.page,
        page_size: params.page_size,
        search: params.search,
      },
    },
  );
}

export function useFlaggedOrders(
  params: FlaggedOrderListParams = {},
  options?: Omit<
    UseQueryOptions<FlaggedOrderListResponse, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<FlaggedOrderListResponse, ApiError>({
    placeholderData: keepPreviousData,
    ...options,
    queryKey: riskKeys.flaggedOrdersList(params),
    queryFn: () => fetchFlaggedOrders(params),
  });
}
