"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { adminOrderKeys } from "@/lib/hooks/api/adminOrders";
import { courierKeys } from "@/lib/hooks/api/courier/keys";
import type {
  ConsignmentRead,
  ReconcileConsignmentRequest,
} from "@/lib/types/courierTypes";

export interface ReconcileConsignmentVariables {
  consignmentId: number;
  payload: ReconcileConsignmentRequest;
}

async function reconcileConsignment({
  consignmentId,
  payload,
}: ReconcileConsignmentVariables): Promise<ConsignmentRead> {
  return apiFetch<ConsignmentRead>(
    `/api/v1/admin/courier/consignments/${consignmentId}/reconcile`,
    {
      method: "POST",
      scope: "admin",
      body: payload,
    },
  );
}

export function useReconcileConsignment(
  options?: Omit<
    UseMutationOptions<
      ConsignmentRead,
      ApiError,
      ReconcileConsignmentVariables
    >,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<ConsignmentRead, ApiError, ReconcileConsignmentVariables>({
    ...options,
    mutationKey: [...courierKeys.all, "reconcile"],
    mutationFn: reconcileConsignment,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: courierKeys.all }),
        queryClient.invalidateQueries({ queryKey: adminOrderKeys.all }),
      ]);
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
