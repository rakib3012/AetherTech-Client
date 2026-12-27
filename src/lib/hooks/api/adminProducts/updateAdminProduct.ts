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
  UpdateAdminProductVariables,
} from "@/lib/types/adminProductTypes";

async function updateAdminProduct({
  productId,
  payload,
}: UpdateAdminProductVariables): Promise<AdminProduct> {
  return apiFetch<AdminProduct>(`/api/v1/admin/products/${productId}`, {
    method: "PATCH",
    scope: "admin",
    body: payload,
  });
}

export function useUpdateAdminProduct(
  options?: Omit<
    UseMutationOptions<AdminProduct, ApiError, UpdateAdminProductVariables>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<AdminProduct, ApiError, UpdateAdminProductVariables>({
    ...options,
    mutationKey: adminProductKeys.update(),
    mutationFn: updateAdminProduct,
    onSuccess: async (data, variables, onMutateResult, context) => {
      queryClient.setQueryData(adminProductKeys.detail(variables.productId), data);
      await queryClient.invalidateQueries({ queryKey: adminProductKeys.lists() });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
