"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { attributeKeys } from "@/lib/hooks/api/attributes/keys";
import type { CatalogMessageResponse } from "@/lib/types/catalogAdminTypes";

async function deleteAttribute(
  attributeId: number,
): Promise<CatalogMessageResponse> {
  return apiFetch<CatalogMessageResponse>(
    `/api/v1/admin/attributes/${attributeId}`,
    {
      method: "DELETE",
      scope: "admin",
    },
  );
}

export function useDeleteAttribute(
  options?: Omit<
    UseMutationOptions<CatalogMessageResponse, ApiError, number>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<CatalogMessageResponse, ApiError, number>({
    ...options,
    mutationKey: attributeKeys.remove(),
    mutationFn: deleteAttribute,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: attributeKeys.all });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
