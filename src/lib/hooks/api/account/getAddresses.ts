"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { accountKeys } from "@/lib/hooks/api/account/keys";
import type { CustomerAddress } from "@/lib/types/accountTypes";

async function fetchCustomerAddresses(): Promise<CustomerAddress[]> {
  return apiFetch<CustomerAddress[]>("/api/v1/me/addresses", {
    method: "GET",
    scope: "customer",
  });
}

export function useGetCustomerAddresses(
  options?: Omit<
    UseQueryOptions<CustomerAddress[], ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<CustomerAddress[], ApiError>({
    ...options,
    queryKey: accountKeys.addresses(),
    queryFn: fetchCustomerAddresses,
  });
}
