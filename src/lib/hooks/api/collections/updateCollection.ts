"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { collectionKeys } from "@/lib/hooks/api/collections/keys";
import type {
  AdminCollection,
  UpdateCollectionVariables,
} from "@/lib/types/collectionTypes";

async function updateCollection({
  collectionId,
  payload,
}: UpdateCollectionVariables): Promise<AdminCollection> {
  return apiFetch<AdminCollection>(`/api/v1/admin/collections/${collectionId}`, {
    method: "PATCH",
    scope: "admin",
    body: payload,
  });
}

export function useUpdateCollection(
  options?: Omit<
    UseMutationOptions<AdminCollection, ApiError, UpdateCollectionVariables>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<AdminCollection, ApiError, UpdateCollectionVariables>({
    ...options,
    mutationKey: collectionKeys.update(),
    mutationFn: updateCollection,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: collectionKeys.lists() });
      await queryClient.invalidateQueries({
        queryKey: collectionKeys.detail(variables.collectionId),
      });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
