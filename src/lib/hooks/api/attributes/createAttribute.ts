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
  AttributeDefCreatePayload,
} from "@/lib/types/catalogAdminTypes";

async function createAttribute(
  payload: AttributeDefCreatePayload,
): Promise<AttributeDef> {
  return apiFetch<AttributeDef>("/api/v1/admin/attributes", {
    method: "POST",
    scope: "admin",
    body: payload,
  });
}

export function useCreateAttribute(
  options?: Omit<
    UseMutationOptions<AttributeDef, ApiError, AttributeDefCreatePayload>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<AttributeDef, ApiError, AttributeDefCreatePayload>({
    ...options,
    mutationKey: attributeKeys.create(),
    mutationFn: createAttribute,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: attributeKeys.all });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
