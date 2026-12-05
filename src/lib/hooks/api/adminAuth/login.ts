"use client";

import { useMutation, useQueryClient, type UseMutationOptions } from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { adminAuthKeys } from "@/lib/hooks/api/adminAuth/keys";
import type { AdminAuthResponse, AdminLoginPayload } from "@/lib/types/adminAuthTypes";

async function loginAdmin(payload: AdminLoginPayload): Promise<AdminAuthResponse> {
  return apiFetch<AdminAuthResponse>("/api/v1/admin/auth/login", {
    method: "POST",
    scope: "admin",
    body: payload,
  });
}

export function useAdminLogin(
  options?: Omit<
    UseMutationOptions<AdminAuthResponse, ApiError, AdminLoginPayload>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<AdminAuthResponse, ApiError, AdminLoginPayload>({
    ...options,
    mutationKey: adminAuthKeys.login(),
    mutationFn: loginAdmin,
    onSuccess: async (data, variables, onMutateResult, context) => {
      queryClient.setQueryData(adminAuthKeys.me(), data.admin);
      await queryClient.invalidateQueries({ queryKey: adminAuthKeys.all });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
