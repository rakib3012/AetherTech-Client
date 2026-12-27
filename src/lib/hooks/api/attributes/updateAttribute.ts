"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { attributeKeys } from "@/lib/hooks/api/attributes/keys";
import type {
  AttributeDef,
  UpdateAttributeVariables,
} from "@/lib/types/catalogAdminTypes";

async function updateAttribute({
  attributeId,
  payload,
}: UpdateAttributeVariables): Promise<AttributeDef> {
  return apiFetch<AttributeDef>(`/api/v1/admin/attributes/${attributeId}`, {
    method: "PATCH",
    scope: "admin",
    body: payload,
  });
}

export function useUpdateAttribute(
  options?: Omit<
    UseMutationOptions<AttributeDef, ApiError, UpdateAttributeVariables>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<AttributeDef, ApiError, UpdateAttributeVariables>({
    ...options,
    mutationKey: attributeKeys.update(),
    mutationFn: updateAttribute,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: attributeKeys.all });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
