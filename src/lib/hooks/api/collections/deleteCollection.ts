"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { collectionKeys } from "@/lib/hooks/api/collections/keys";
import type { AdminCollectionDeleteResponse } from "@/lib/types/collectionTypes";

async function deleteCollection(
  collectionId: number,
): Promise<AdminCollectionDeleteResponse> {
  return apiFetch<AdminCollectionDeleteResponse>(
    `/api/v1/admin/collections/${collectionId}`,
    {
      method: "DELETE",
      scope: "admin",
    },
  );
}

export function useDeleteCollection(
  options?: Omit<
    UseMutationOptions<AdminCollectionDeleteResponse, ApiError, number>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<AdminCollectionDeleteResponse, ApiError, number>({
    ...options,
    mutationKey: collectionKeys.remove(),
    mutationFn: deleteCollection,
    onSuccess: async (data, collectionId, onMutateResult, context) => {
      queryClient.removeQueries({
        queryKey: collectionKeys.detail(collectionId),
      });
      await queryClient.invalidateQueries({ queryKey: collectionKeys.lists() });
      await options?.onSuccess?.(data, collectionId, onMutateResult, context);
    },
  });
}
