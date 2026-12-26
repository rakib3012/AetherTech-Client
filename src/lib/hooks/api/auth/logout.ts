"use client";

import { useMutation, useQueryClient, type UseMutationOptions } from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { accountKeys } from "@/lib/hooks/api/account/keys";
import { authKeys } from "@/lib/hooks/api/auth/keys";
import type { AuthMessageResponse } from "@/lib/types/authTypes";

async function logoutCustomer(): Promise<AuthMessageResponse> {
  return apiFetch<AuthMessageResponse>("/api/v1/auth/logout", {
    method: "POST",
    scope: "customer",
  });
}

export function useCustomerLogout(
  options?: Omit<
    UseMutationOptions<AuthMessageResponse, ApiError, void>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<AuthMessageResponse, ApiError, void>({
    ...options,
    mutationKey: authKeys.logout(),
    mutationFn: logoutCustomer,
    onSuccess: async (data, variables, onMutateResult, context) => {
      queryClient.removeQueries({ queryKey: authKeys.all });
      queryClient.removeQueries({ queryKey: accountKeys.all });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
