"use client";

import { useMutation, useQueryClient, type UseMutationOptions } from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { accountKeys } from "@/lib/hooks/api/account/keys";
import { authKeys } from "@/lib/hooks/api/auth/keys";
import type { CustomerAuthResponse, CustomerRegisterPayload } from "@/lib/types/authTypes";

async function registerCustomer(payload: CustomerRegisterPayload): Promise<CustomerAuthResponse> {
  return apiFetch<CustomerAuthResponse>("/api/v1/auth/register", {
    method: "POST",
    scope: "customer",
    body: payload,
  });
}

export function useCustomerRegister(
  options?: Omit<
    UseMutationOptions<CustomerAuthResponse, ApiError, CustomerRegisterPayload>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<CustomerAuthResponse, ApiError, CustomerRegisterPayload>({
    ...options,
    mutationKey: authKeys.register(),
    mutationFn: registerCustomer,
    onSuccess: async (data, variables, onMutateResult, context) => {
      queryClient.removeQueries({ queryKey: accountKeys.all });
      queryClient.setQueryData(authKeys.me(), data.user);
      await queryClient.invalidateQueries({ queryKey: authKeys.all });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
