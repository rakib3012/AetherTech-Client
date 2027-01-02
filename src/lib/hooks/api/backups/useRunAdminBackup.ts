"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { backupKeys } from "@/lib/hooks/api/backups/keys";
import type { BackupRunResponse } from "@/lib/types/backupTypes";

async function runAdminBackup(): Promise<BackupRunResponse> {
  return apiFetch<BackupRunResponse>("/api/v1/admin/backups/run", {
    method: "POST",
    scope: "admin",
  });
}

export function useRunAdminBackup(
  options?: Omit<
    UseMutationOptions<BackupRunResponse, ApiError, void>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<BackupRunResponse, ApiError, void>({
    ...options,
    mutationKey: backupKeys.run(),
    mutationFn: runAdminBackup,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: backupKeys.all });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
