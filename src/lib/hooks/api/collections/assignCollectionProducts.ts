"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { collectionKeys } from "@/lib/hooks/api/collections/keys";
import type {
  AdminCollectionDetail,
  AssignCollectionProductsVariables,
} from "@/lib/types/collectionTypes";

async function assignCollectionProducts({
  collectionId,
  payload,
}: AssignCollectionProductsVariables): Promise<AdminCollectionDetail> {
  return apiFetch<AdminCollectionDetail>(
    `/api/v1/admin/collections/${collectionId}/products`,
    {
      method: "PUT",
      scope: "admin",
      body: payload,
    },
  );
}

export function useAssignCollectionProducts(
  options?: Omit<
    UseMutationOptions<
      AdminCollectionDetail,
      ApiError,
      AssignCollectionProductsVariables
    >,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<
    AdminCollectionDetail,
    ApiError,
    AssignCollectionProductsVariables
  >({
    ...options,
    mutationKey: collectionKeys.assignProducts(),
    mutationFn: assignCollectionProducts,
    onSuccess: async (data, variables, onMutateResult, context) => {
      queryClient.setQueryData(collectionKeys.detail(variables.collectionId), data);
      await queryClient.invalidateQueries({ queryKey: collectionKeys.lists() });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
