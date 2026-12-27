"use client";

import {
  keepPreviousData,
  useQuery,
  type UseQueryOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError, type QueryParamValue } from "@/lib/api/client";
import { adminUserKeys } from "@/lib/hooks/api/adminUsers/keys";
import type {
  StaffUserListParams,
  StaffUserListResponse,
} from "@/lib/types/adminUsersTypes";

async function fetchAdminUsers(
  params: StaffUserListParams,
): Promise<StaffUserListResponse> {
  return apiFetch<StaffUserListResponse>("/api/v1/admin/users", {
    method: "GET",
    scope: "admin",
    query: params as Record<string, QueryParamValue>,
  });
}

export function useAdminUsers(
  params: StaffUserListParams = {},
  options?: Omit<
    UseQueryOptions<StaffUserListResponse, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<StaffUserListResponse, ApiError>({
    ...options,
    queryKey: adminUserKeys.list(params),
    queryFn: () => fetchAdminUsers(params),
    placeholderData: keepPreviousData,
  });
}
