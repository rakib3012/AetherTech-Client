"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { couponKeys } from "@/lib/hooks/api/coupons/keys";
import type { CouponDeleteResponse } from "@/lib/types/couponTypes";

async function deleteCoupon(couponId: number): Promise<CouponDeleteResponse> {
  return apiFetch<CouponDeleteResponse>(`/api/v1/admin/coupons/${couponId}`, {
    method: "DELETE",
    scope: "admin",
  });
}

export function useDeleteCoupon(
  options?: Omit<
    UseMutationOptions<CouponDeleteResponse, ApiError, number>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<CouponDeleteResponse, ApiError, number>({
    ...options,
    mutationKey: couponKeys.remove(),
    mutationFn: deleteCoupon,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: couponKeys.all });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
