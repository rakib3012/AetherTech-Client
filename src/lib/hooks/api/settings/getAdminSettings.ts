"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { settingsKeys } from "@/lib/hooks/api/settings/keys";
import type { AdminSettings } from "@/lib/types/settingsTypes";

async function fetchAdminSettings(): Promise<AdminSettings> {
  return apiFetch<AdminSettings>("/api/v1/admin/settings", {
    method: "GET",
    scope: "admin",
  });
}

export function useGetAdminSettings(
  options?: Omit<
    UseQueryOptions<AdminSettings, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<AdminSettings, ApiError>({
    ...options,
    queryKey: settingsKeys.admin(),
    queryFn: fetchAdminSettings,
  });
}
