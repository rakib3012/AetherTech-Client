"use client";

import {
  keepPreviousData,
  useQuery,
  type UseQueryOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { incompleteOrderKeys } from "@/lib/hooks/api/incompleteOrders/keys";
import type {
  AdminIncompleteOrderListParams,
  AdminIncompleteOrderListResponse,
} from "@/lib/types/incompleteOrderTypes";

async function fetchAdminIncompleteOrders(
  params: AdminIncompleteOrderListParams,
): Promise<AdminIncompleteOrderListResponse> {
  return apiFetch<AdminIncompleteOrderListResponse>(
    "/api/v1/admin/incomplete-orders",
    {
      method: "GET",
      scope: "admin",
      query: {
        search: params.search,
        page: params.page,
        page_size: params.page_size,
      },
    },
  );
}

export function useAdminIncompleteOrders(
  params: AdminIncompleteOrderListParams = {},
  options?: Omit<
    UseQueryOptions<AdminIncompleteOrderListResponse, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<AdminIncompleteOrderListResponse, ApiError>({
    placeholderData: keepPreviousData,
    ...options,
    queryKey: incompleteOrderKeys.list(params),
    queryFn: () => fetchAdminIncompleteOrders(params),
  });
}
