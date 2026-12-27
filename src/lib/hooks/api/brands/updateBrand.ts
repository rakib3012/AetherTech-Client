"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { brandKeys } from "@/lib/hooks/api/brands/keys";
import type { Brand, UpdateBrandVariables } from "@/lib/types/catalogAdminTypes";

async function updateBrand({
  brandId,
  payload,
}: UpdateBrandVariables): Promise<Brand> {
  return apiFetch<Brand>(`/api/v1/admin/brands/${brandId}`, {
    method: "PATCH",
    scope: "admin",
    body: payload,
  });
}

export function useUpdateBrand(
  options?: Omit<
    UseMutationOptions<Brand, ApiError, UpdateBrandVariables>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<Brand, ApiError, UpdateBrandVariables>({
    ...options,
    mutationKey: brandKeys.update(),
    mutationFn: updateBrand,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: brandKeys.all });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
