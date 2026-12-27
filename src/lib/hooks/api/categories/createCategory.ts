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
  CategoryCreatePayload,
} from "@/lib/types/catalogAdminTypes";

async function createCategory(
  payload: CategoryCreatePayload,
): Promise<Category> {
  return apiFetch<Category>("/api/v1/admin/categories", {
    method: "POST",
    scope: "admin",
    body: payload,
  });
}

export function useCreateCategory(
  options?: Omit<
    UseMutationOptions<Category, ApiError, CategoryCreatePayload>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<Category, ApiError, CategoryCreatePayload>({
    ...options,
    mutationKey: categoryKeys.create(),
    mutationFn: createCategory,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: categoryKeys.all });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
