"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { adminOrderKeys } from "@/lib/hooks/api/adminOrders";
import { courierKeys } from "@/lib/hooks/api/courier/keys";
import type { SyncActiveResponse } from "@/lib/types/courierTypes";

async function syncActiveConsignments(): Promise<SyncActiveResponse> {
  return apiFetch<SyncActiveResponse>("/api/v1/admin/courier/sync-active", {
    method: "POST",
    scope: "admin",
  });
}

export function useSyncActiveConsignments(
  options?: Omit<
    UseMutationOptions<SyncActiveResponse, ApiError, void>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<SyncActiveResponse, ApiError, void>({
    ...options,
    mutationKey: [...courierKeys.all, "sync-active"],
    mutationFn: syncActiveConsignments,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: courierKeys.all }),
        queryClient.invalidateQueries({ queryKey: adminOrderKeys.all }),
      ]);
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
