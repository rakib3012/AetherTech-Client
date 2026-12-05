"use client";

import { useMutation, useQueryClient, type UseMutationOptions } from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { adminAuthKeys } from "@/lib/hooks/api/adminAuth/keys";
import type { AdminMessageResponse } from "@/lib/types/adminAuthTypes";

async function logoutAdmin(): Promise<AdminMessageResponse> {
  return apiFetch<AdminMessageResponse>("/api/v1/admin/auth/logout", {
    method: "POST",
    scope: "admin",
  });
}

export function useAdminLogout(
  options?: Omit<
    UseMutationOptions<AdminMessageResponse, ApiError, void>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<AdminMessageResponse, ApiError, void>({
    ...options,
    mutationKey: adminAuthKeys.logout(),
    mutationFn: logoutAdmin,
    onSuccess: async (data, variables, onMutateResult, context) => {
      queryClient.removeQueries({ queryKey: adminAuthKeys.all });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
