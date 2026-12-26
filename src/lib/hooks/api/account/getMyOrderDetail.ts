"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { accountKeys } from "@/lib/hooks/api/account/keys";
import type { CustomerOrderDetail } from "@/lib/types/accountTypes";

async function fetchMyOrderDetail(
  orderNumber: string,
): Promise<CustomerOrderDetail> {
  return apiFetch<CustomerOrderDetail>(
    `/api/v1/me/orders/${encodeURIComponent(orderNumber)}`,
    {
      method: "GET",
      scope: "customer",
    },
  );
}

export function useGetMyOrderDetail(
  orderNumber: string | null | undefined,
  options?: Omit<
    UseQueryOptions<CustomerOrderDetail, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<CustomerOrderDetail, ApiError>({
    ...options,
    enabled: Boolean(orderNumber) && (options?.enabled ?? true),
    queryKey: accountKeys.orderDetail(orderNumber ?? ""),
    queryFn: () => fetchMyOrderDetail(orderNumber as string),
  });
}
