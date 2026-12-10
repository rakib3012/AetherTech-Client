"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { cartKeys } from "@/lib/hooks/api/cart/keys";
import type {
  CartValidatePayload,
  CartValidateResponse,
} from "@/lib/types/cartTypes";

async function validateCart(
  payload: CartValidatePayload,
): Promise<CartValidateResponse> {
  return apiFetch<CartValidateResponse>("/api/v1/cart/validate", {
    method: "POST",
    scope: "customer",
    body: payload,
  });
}

export function useValidateCart(
  options?: Omit<
    UseMutationOptions<CartValidateResponse, ApiError, CartValidatePayload>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<CartValidateResponse, ApiError, CartValidatePayload>({
    ...options,
    mutationKey: cartKeys.validate(),
    mutationFn: validateCart,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: cartKeys.all });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
