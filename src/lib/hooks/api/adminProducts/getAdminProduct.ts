"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { adminProductKeys } from "@/lib/hooks/api/adminProducts/keys";
import type { AdminProduct } from "@/lib/types/adminProductTypes";

async function fetchAdminProduct(productId: number): Promise<AdminProduct> {
  return apiFetch<AdminProduct>(`/api/v1/admin/products/${productId}`, {
    method: "GET",
    scope: "admin",
  });
}

export function useGetAdminProduct(
  productId: number,
  options?: Omit<UseQueryOptions<AdminProduct, ApiError>, "queryKey" | "queryFn">,
) {
  return useQuery<AdminProduct, ApiError>({
    ...options,
    queryKey: adminProductKeys.detail(productId),
    queryFn: () => fetchAdminProduct(productId),
    enabled: productId > 0 && (options?.enabled ?? true),
  });
}
