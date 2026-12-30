"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { adminOrderKeys } from "@/lib/hooks/api/adminOrders";
import { courierKeys } from "@/lib/hooks/api/courier/keys";
import type { ConsignmentRead } from "@/lib/types/courierTypes";

async function dispatchOrderToCourier(
  orderId: number,
): Promise<ConsignmentRead> {
  return apiFetch<ConsignmentRead>(`/api/v1/admin/orders/${orderId}/dispatch`, {
    method: "POST",
    scope: "admin",
  });
}

export function useDispatchOrderToCourier(
  options?: Omit<
    UseMutationOptions<ConsignmentRead, ApiError, number>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<ConsignmentRead, ApiError, number>({
    ...options,
    mutationKey: [...courierKeys.all, "dispatch"],
    mutationFn: dispatchOrderToCourier,
    onSuccess: async (data, orderId, onMutateResult, context) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: adminOrderKeys.detail(orderId),
        }),
        queryClient.invalidateQueries({
          queryKey: adminOrderKeys.lists(),
        }),
        queryClient.invalidateQueries({
          queryKey: courierKeys.all,
        }),
      ]);
      await options?.onSuccess?.(data, orderId, onMutateResult, context);
    },
  });
}
