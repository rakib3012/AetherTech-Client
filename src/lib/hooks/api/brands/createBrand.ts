"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { brandKeys } from "@/lib/hooks/api/brands/keys";
import type { Brand, BrandCreatePayload } from "@/lib/types/catalogAdminTypes";

async function createBrand(payload: BrandCreatePayload): Promise<Brand> {
  return apiFetch<Brand>("/api/v1/admin/brands", {
    method: "POST",
    scope: "admin",
    body: payload,
  });
}

export function useCreateBrand(
  options?: Omit<
    UseMutationOptions<Brand, ApiError, BrandCreatePayload>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<Brand, ApiError, BrandCreatePayload>({
    ...options,
    mutationKey: brandKeys.create(),
    mutationFn: createBrand,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: brandKeys.all });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
