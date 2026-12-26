"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { accountKeys } from "@/lib/hooks/api/account/keys";
import type {
  CustomerAddress,
  CustomerAddressCreatePayload,
} from "@/lib/types/accountTypes";

async function createCustomerAddress(
  payload: CustomerAddressCreatePayload,
): Promise<CustomerAddress> {
  return apiFetch<CustomerAddress>("/api/v1/me/addresses", {
    method: "POST",
    scope: "customer",
    body: payload,
  });
}

export function useCreateCustomerAddress(
  options?: Omit<
    UseMutationOptions<
      CustomerAddress,
      ApiError,
      CustomerAddressCreatePayload
    >,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<CustomerAddress, ApiError, CustomerAddressCreatePayload>({
    ...options,
    mutationKey: accountKeys.createAddress(),
    mutationFn: createCustomerAddress,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: accountKeys.addresses() });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
