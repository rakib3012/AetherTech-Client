"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { backupKeys } from "@/lib/hooks/api/backups/keys";
import type { BackupOverviewResponse } from "@/lib/types/backupTypes";

async function fetchAdminBackups(): Promise<BackupOverviewResponse> {
  return apiFetch<BackupOverviewResponse>("/api/v1/admin/backups", {
    method: "GET",
    scope: "admin",
  });
}

export function useAdminBackups(
  options?: Omit<
    UseQueryOptions<BackupOverviewResponse, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<BackupOverviewResponse, ApiError>({
    ...options,
    queryKey: backupKeys.overview(),
    queryFn: fetchAdminBackups,
  });
}
