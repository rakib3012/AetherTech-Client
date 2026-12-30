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

async function syncConsignment(
  consignmentId: number,
): Promise<ConsignmentRead> {
  return apiFetch<ConsignmentRead>(
    `/api/v1/admin/courier/consignments/${consignmentId}/sync`,
    {
      method: "POST",
      scope: "admin",
    },
  );
}

export function useSyncConsignment(
  options?: Omit<
    UseMutationOptions<ConsignmentRead, ApiError, number>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<ConsignmentRead, ApiError, number>({
    ...options,
    mutationKey: [...courierKeys.all, "sync"],
    mutationFn: syncConsignment,
    onSuccess: async (data, consignmentId, onMutateResult, context) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: courierKeys.all }),
        queryClient.invalidateQueries({ queryKey: adminOrderKeys.all }),
      ]);
      await options?.onSuccess?.(data, consignmentId, onMutateResult, context);
    },
  });
}
