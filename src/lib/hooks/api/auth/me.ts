"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { authKeys } from "@/lib/hooks/api/auth/keys";
import type { CustomerUser } from "@/lib/types/authTypes";

async function fetchCustomerMe(): Promise<CustomerUser> {
  return apiFetch<CustomerUser>("/api/v1/auth/me", {
    method: "GET",
    scope: "customer",
  });
}

export function useCustomerMe(
  options?: Omit<UseQueryOptions<CustomerUser, ApiError>, "queryKey" | "queryFn">,
) {
  return useQuery<CustomerUser, ApiError>({
    ...options,
    queryKey: authKeys.me(),
    queryFn: fetchCustomerMe,
    retry: false,
  });
}
