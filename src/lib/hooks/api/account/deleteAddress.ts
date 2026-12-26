"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { accountKeys } from "@/lib/hooks/api/account/keys";

async function deleteCustomerAddress(addressId: number): Promise<void> {
  await apiFetch<void>(`/api/v1/me/addresses/${addressId}`, {
    method: "DELETE",
    scope: "customer",
  });
}

export function useDeleteCustomerAddress(
  options?: Omit<
    UseMutationOptions<void, ApiError, number>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, number>({
    ...options,
    mutationKey: accountKeys.deleteAddress(),
    mutationFn: deleteCustomerAddress,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: accountKeys.addresses() });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
