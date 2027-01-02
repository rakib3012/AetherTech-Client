"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { pushKeys } from "@/lib/hooks/api/push/keys";
import type { PushConfigResponse } from "@/lib/types/pushTypes";

async function fetchAdminPushConfig(): Promise<PushConfigResponse> {
  return apiFetch<PushConfigResponse>("/api/v1/admin/push/config", {
    method: "GET",
    scope: "admin",
  });
}

export function useAdminPushConfig(
  options?: Omit<
    UseQueryOptions<PushConfigResponse, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<PushConfigResponse, ApiError>({
    ...options,
    queryKey: pushKeys.config(),
    queryFn: fetchAdminPushConfig,
  });
}
