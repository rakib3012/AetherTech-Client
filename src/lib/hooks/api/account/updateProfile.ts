"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { accountKeys } from "@/lib/hooks/api/account/keys";
import { authKeys } from "@/lib/hooks/api/auth/keys";
import type { CustomerProfileUpdatePayload } from "@/lib/types/accountTypes";
import type { CustomerUser } from "@/lib/types/authTypes";

async function updateCustomerProfile(
  payload: CustomerProfileUpdatePayload,
): Promise<CustomerUser> {
  return apiFetch<CustomerUser>("/api/v1/auth/me", {
    method: "PATCH",
    scope: "customer",
    body: payload,
  });
}

export function useUpdateCustomerProfile(
  options?: Omit<
    UseMutationOptions<CustomerUser, ApiError, CustomerProfileUpdatePayload>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<CustomerUser, ApiError, CustomerProfileUpdatePayload>({
    ...options,
    mutationKey: accountKeys.updateProfile(),
    mutationFn: updateCustomerProfile,
    onSuccess: async (data, variables, onMutateResult, context) => {
      queryClient.setQueryData(authKeys.me(), data);
      await queryClient.invalidateQueries({ queryKey: authKeys.all });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
