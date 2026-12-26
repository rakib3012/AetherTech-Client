"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { couponKeys } from "@/lib/hooks/api/coupons/keys";
import type { Coupon, CouponCreatePayload } from "@/lib/types/couponTypes";

async function createCoupon(payload: CouponCreatePayload): Promise<Coupon> {
  return apiFetch<Coupon>("/api/v1/admin/coupons", {
    method: "POST",
    scope: "admin",
    body: payload,
  });
}

export function useCreateCoupon(
  options?: Omit<
    UseMutationOptions<Coupon, ApiError, CouponCreatePayload>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<Coupon, ApiError, CouponCreatePayload>({
    ...options,
    mutationKey: couponKeys.create(),
    mutationFn: createCoupon,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: couponKeys.all });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
