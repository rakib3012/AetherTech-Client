"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { incompleteOrderKeys } from "@/lib/hooks/api/incompleteOrders/keys";
import type { AdminIncompleteOrderCleanupResponse } from "@/lib/types/incompleteOrderTypes";

async function cleanupIncompleteOrders(): Promise<AdminIncompleteOrderCleanupResponse> {
  return apiFetch<AdminIncompleteOrderCleanupResponse>(
    "/api/v1/admin/incomplete-orders/cleanup",
    {
      method: "POST",
      scope: "admin",
    },
  );
}

export function useCleanupIncompleteOrders() {
  const queryClient = useQueryClient();

  return useMutation<AdminIncompleteOrderCleanupResponse, ApiError, void>({
    mutationFn: cleanupIncompleteOrders,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: incompleteOrderKeys.all,
      });
    },
  });
}
