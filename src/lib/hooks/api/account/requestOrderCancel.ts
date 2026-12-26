"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { accountKeys } from "@/lib/hooks/api/account/keys";
import type {
  CustomerCancelRequestPayload,
  CustomerCancelRequestResponse,
} from "@/lib/types/accountTypes";

export interface RequestOrderCancelVariables {
  orderNumber: string;
  payload?: CustomerCancelRequestPayload;
}

async function requestOrderCancel({
  orderNumber,
  payload,
}: RequestOrderCancelVariables): Promise<CustomerCancelRequestResponse> {
  return apiFetch<CustomerCancelRequestResponse>(
    `/api/v1/me/orders/${encodeURIComponent(orderNumber)}/cancel-request`,
    {
      method: "POST",
      scope: "customer",
      body: payload ?? {},
    },
  );
}

export function useRequestOrderCancel(
  options?: Omit<
    UseMutationOptions<
      CustomerCancelRequestResponse,
      ApiError,
      RequestOrderCancelVariables
    >,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<
    CustomerCancelRequestResponse,
    ApiError,
    RequestOrderCancelVariables
  >({
    ...options,
    mutationKey: accountKeys.requestCancel(),
    mutationFn: requestOrderCancel,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: accountKeys.orderDetail(variables.orderNumber),
        }),
        queryClient.invalidateQueries({
          queryKey: accountKeys.orderLists(),
        }),
      ]);
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
