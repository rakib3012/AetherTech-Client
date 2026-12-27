"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { categoryKeys } from "@/lib/hooks/api/categories/keys";
import type {
  Category,
  UpdateCategoryVariables,
} from "@/lib/types/catalogAdminTypes";

async function updateCategory({
  categoryId,
  payload,
}: UpdateCategoryVariables): Promise<Category> {
  return apiFetch<Category>(`/api/v1/admin/categories/${categoryId}`, {
    method: "PATCH",
    scope: "admin",
    body: payload,
  });
}

export function useUpdateCategory(
  options?: Omit<
    UseMutationOptions<Category, ApiError, UpdateCategoryVariables>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<Category, ApiError, UpdateCategoryVariables>({
    ...options,
    mutationKey: categoryKeys.update(),
    mutationFn: updateCategory,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: categoryKeys.all });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
