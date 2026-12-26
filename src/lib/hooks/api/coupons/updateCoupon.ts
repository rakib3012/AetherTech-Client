"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { couponKeys } from "@/lib/hooks/api/coupons/keys";
import type { Coupon, UpdateCouponVariables } from "@/lib/types/couponTypes";

async function updateCoupon({
  couponId,
  payload,
}: UpdateCouponVariables): Promise<Coupon> {
  return apiFetch<Coupon>(`/api/v1/admin/coupons/${couponId}`, {
    method: "PATCH",
    scope: "admin",
    body: payload,
  });
}

export function useUpdateCoupon(
  options?: Omit<
    UseMutationOptions<Coupon, ApiError, UpdateCouponVariables>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<Coupon, ApiError, UpdateCouponVariables>({
    ...options,
    mutationKey: couponKeys.update(),
    mutationFn: updateCoupon,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: couponKeys.all });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
