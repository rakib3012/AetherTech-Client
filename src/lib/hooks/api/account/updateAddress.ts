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
  CustomerAddressUpdatePayload,
} from "@/lib/types/accountTypes";

export interface UpdateCustomerAddressVariables {
  addressId: number;
  payload: CustomerAddressUpdatePayload;
}

async function updateCustomerAddress({
  addressId,
  payload,
}: UpdateCustomerAddressVariables): Promise<CustomerAddress> {
  return apiFetch<CustomerAddress>(`/api/v1/me/addresses/${addressId}`, {
    method: "PATCH",
    scope: "customer",
    body: payload,
  });
}

export function useUpdateCustomerAddress(
  options?: Omit<
    UseMutationOptions<
      CustomerAddress,
      ApiError,
      UpdateCustomerAddressVariables
    >,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<
    CustomerAddress,
    ApiError,
    UpdateCustomerAddressVariables
  >({
    ...options,
    mutationKey: accountKeys.updateAddress(),
    mutationFn: updateCustomerAddress,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: accountKeys.addresses() });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
