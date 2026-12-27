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
  AdminCollectionCreatePayload,
} from "@/lib/types/collectionTypes";

async function createCollection(
  payload: AdminCollectionCreatePayload,
): Promise<AdminCollection> {
  return apiFetch<AdminCollection>("/api/v1/admin/collections", {
    method: "POST",
    scope: "admin",
    body: payload,
  });
}

export function useCreateCollection(
  options?: Omit<
    UseMutationOptions<AdminCollection, ApiError, AdminCollectionCreatePayload>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<AdminCollection, ApiError, AdminCollectionCreatePayload>({
    ...options,
    mutationKey: collectionKeys.create(),
    mutationFn: createCollection,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: collectionKeys.all });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
