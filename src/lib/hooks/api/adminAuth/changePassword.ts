"use client";

import { useMutation, useQueryClient, type UseMutationOptions } from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { adminAuthKeys } from "@/lib/hooks/api/adminAuth/keys";
import type {
  AdminChangePasswordPayload,
  AdminMessageResponse,
} from "@/lib/types/adminAuthTypes";

async function changeAdminPassword(
  payload: AdminChangePasswordPayload,
): Promise<AdminMessageResponse> {
  return apiFetch<AdminMessageResponse>("/api/v1/admin/auth/change-password", {
    method: "POST",
    scope: "admin",
    body: payload,
  });
}

export function useAdminChangePassword(
  options?: Omit<
    UseMutationOptions<AdminMessageResponse, ApiError, AdminChangePasswordPayload>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<AdminMessageResponse, ApiError, AdminChangePasswordPayload>({
    ...options,
    mutationKey: adminAuthKeys.changePassword(),
    mutationFn: changeAdminPassword,
    onSuccess: async (data, variables, onMutateResult, context) => {
      queryClient.removeQueries({ queryKey: adminAuthKeys.all });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
