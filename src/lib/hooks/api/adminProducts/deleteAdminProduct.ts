"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { adminProductKeys } from "@/lib/hooks/api/adminProducts/keys";
import type { AdminMessageResponse } from "@/lib/types/adminProductTypes";

async function deleteAdminProduct(
  productId: number,
): Promise<AdminMessageResponse> {
  return apiFetch<AdminMessageResponse>(`/api/v1/admin/products/${productId}`, {
    method: "DELETE",
    scope: "admin",
  });
}

export function useDeleteAdminProduct(
  options?: Omit<
    UseMutationOptions<AdminMessageResponse, ApiError, number>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<AdminMessageResponse, ApiError, number>({
    ...options,
    mutationKey: adminProductKeys.remove(),
    mutationFn: deleteAdminProduct,
    onSuccess: async (data, productId, onMutateResult, context) => {
      queryClient.removeQueries({ queryKey: adminProductKeys.detail(productId) });
      await queryClient.invalidateQueries({ queryKey: adminProductKeys.lists() });
      await options?.onSuccess?.(data, productId, onMutateResult, context);
    },
  });
}
