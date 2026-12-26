"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { settingsKeys } from "@/lib/hooks/api/settings/keys";
import type {
  AdminSettings,
  AdminSettingsUpdatePayload,
} from "@/lib/types/settingsTypes";

async function updateAdminSettings(
  payload: AdminSettingsUpdatePayload,
): Promise<AdminSettings> {
  return apiFetch<AdminSettings>("/api/v1/admin/settings", {
    method: "PATCH",
    scope: "admin",
    body: payload,
  });
}

export function useUpdateAdminSettings(
  options?: Omit<
    UseMutationOptions<AdminSettings, ApiError, AdminSettingsUpdatePayload>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<AdminSettings, ApiError, AdminSettingsUpdatePayload>({
    ...options,
    mutationKey: settingsKeys.update(),
    mutationFn: updateAdminSettings,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: settingsKeys.all });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
