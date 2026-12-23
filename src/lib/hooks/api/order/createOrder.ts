"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { cartKeys } from "@/lib/hooks/api/cart/keys";
import { orderKeys } from "@/lib/hooks/api/order/keys";
import type {
  OrderCreatePayload,
  OrderCreateResponse,
} from "@/lib/types/orderTypes";

export type CreateOrderVariables = {
  payload: OrderCreatePayload;
  idempotencyKey: string;
};

async function createOrder({
  payload,
  idempotencyKey,
}: CreateOrderVariables): Promise<OrderCreateResponse> {
  return apiFetch<OrderCreateResponse>("/api/v1/orders", {
    method: "POST",
    scope: "customer",
    headers: { "Idempotency-Key": idempotencyKey },
    body: payload,
  });
}

export function useCreateOrder(
  options?: Omit<
    UseMutationOptions<OrderCreateResponse, ApiError, CreateOrderVariables>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<OrderCreateResponse, ApiError, CreateOrderVariables>({
    ...options,
    mutationKey: orderKeys.create(),
    mutationFn: createOrder,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: cartKeys.all });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
