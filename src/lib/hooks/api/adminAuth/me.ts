"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { adminAuthKeys } from "@/lib/hooks/api/adminAuth/keys";
import type { AdminUser } from "@/lib/types/adminAuthTypes";

async function fetchAdminMe(): Promise<AdminUser> {
  return apiFetch<AdminUser>("/api/v1/admin/auth/me", {
    method: "GET",
    scope: "admin",
  });
}

export function useAdminMe(
  options?: Omit<UseQueryOptions<AdminUser, ApiError>, "queryKey" | "queryFn">,
) {
  return useQuery<AdminUser, ApiError>({
    ...options,
    queryKey: adminAuthKeys.me(),
    queryFn: fetchAdminMe,
    retry: false,
  });
}
