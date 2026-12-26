"use client";

import {
  keepPreviousData,
  useQuery,
  type UseQueryOptions,
} from "@tanstack/react-query";

import {
  apiFetch,
  type ApiError,
  type QueryParamValue,
} from "@/lib/api/client";
import { accountKeys } from "@/lib/hooks/api/account/keys";
import type {
  CustomerOrderListParams,
  CustomerOrderListResponse,
} from "@/lib/types/accountTypes";

async function fetchMyOrders(
  params: CustomerOrderListParams,
): Promise<CustomerOrderListResponse> {
  return apiFetch<CustomerOrderListResponse>("/api/v1/me/orders", {
    method: "GET",
    scope: "customer",
    query: params as Record<string, QueryParamValue>,
  });
}

export function useGetMyOrders(
  params: CustomerOrderListParams = {},
  options?: Omit<
    UseQueryOptions<CustomerOrderListResponse, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<CustomerOrderListResponse, ApiError>({
    ...options,
    queryKey: accountKeys.orderList(params),
    queryFn: () => fetchMyOrders(params),
    placeholderData: keepPreviousData,
  });
}
