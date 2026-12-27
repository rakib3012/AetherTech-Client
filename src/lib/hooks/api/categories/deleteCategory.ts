"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { categoryKeys } from "@/lib/hooks/api/categories/keys";
import type { CatalogMessageResponse } from "@/lib/types/catalogAdminTypes";

async function deleteCategory(
  categoryId: number,
): Promise<CatalogMessageResponse> {
  return apiFetch<CatalogMessageResponse>(
    `/api/v1/admin/categories/${categoryId}`,
    {
      method: "DELETE",
      scope: "admin",
    },
  );
}

export function useDeleteCategory(
  options?: Omit<
    UseMutationOptions<CatalogMessageResponse, ApiError, number>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<CatalogMessageResponse, ApiError, number>({
    ...options,
    mutationKey: categoryKeys.remove(),
    mutationFn: deleteCategory,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: categoryKeys.all });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
