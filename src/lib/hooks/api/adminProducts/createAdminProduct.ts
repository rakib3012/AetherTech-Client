"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { adminProductKeys } from "@/lib/hooks/api/adminProducts/keys";
import type {
  AdminProduct,
  AdminProductCreatePayload,
} from "@/lib/types/adminProductTypes";

async function createAdminProduct(
  payload: AdminProductCreatePayload,
): Promise<AdminProduct> {
  return apiFetch<AdminProduct>("/api/v1/admin/products", {
    method: "POST",
    scope: "admin",
    body: payload,
  });
}

export function useCreateAdminProduct(
  options?: Omit<
    UseMutationOptions<AdminProduct, ApiError, AdminProductCreatePayload>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<AdminProduct, ApiError, AdminProductCreatePayload>({
    ...options,
    mutationKey: adminProductKeys.create(),
    mutationFn: createAdminProduct,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: adminProductKeys.lists() });
      queryClient.setQueryData(adminProductKeys.detail(data.id), data);
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
