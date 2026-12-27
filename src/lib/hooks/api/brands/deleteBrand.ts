"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { brandKeys } from "@/lib/hooks/api/brands/keys";
import type { CatalogMessageResponse } from "@/lib/types/catalogAdminTypes";

async function deleteBrand(brandId: number): Promise<CatalogMessageResponse> {
  return apiFetch<CatalogMessageResponse>(`/api/v1/admin/brands/${brandId}`, {
    method: "DELETE",
    scope: "admin",
  });
}

export function useDeleteBrand(
  options?: Omit<
    UseMutationOptions<CatalogMessageResponse, ApiError, number>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<CatalogMessageResponse, ApiError, number>({
    ...options,
    mutationKey: brandKeys.remove(),
    mutationFn: deleteBrand,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: brandKeys.all });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
