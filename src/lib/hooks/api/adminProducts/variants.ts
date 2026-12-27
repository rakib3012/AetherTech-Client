"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { adminProductKeys } from "@/lib/hooks/api/adminProducts/keys";
import type {
  AdminMessageResponse,
  AdminProductVariant,
  CreateVariantVariables,
  DeleteVariantVariables,
  UpdateVariantVariables,
} from "@/lib/types/adminProductTypes";

async function createProductVariant({
  productId,
  payload,
}: CreateVariantVariables): Promise<AdminProductVariant> {
  return apiFetch<AdminProductVariant>(
    `/api/v1/admin/products/${productId}/variants`,
    {
      method: "POST",
      scope: "admin",
      body: payload,
    },
  );
}

async function updateProductVariant({
  productId,
  variantId,
  payload,
}: UpdateVariantVariables): Promise<AdminProductVariant> {
  return apiFetch<AdminProductVariant>(
    `/api/v1/admin/products/${productId}/variants/${variantId}`,
    {
      method: "PATCH",
      scope: "admin",
      body: payload,
    },
  );
}

async function deleteProductVariant({
  productId,
  variantId,
}: DeleteVariantVariables): Promise<AdminMessageResponse> {
  return apiFetch<AdminMessageResponse>(
    `/api/v1/admin/products/${productId}/variants/${variantId}`,
    {
      method: "DELETE",
      scope: "admin",
    },
  );
}

export function useCreateProductVariant(
  options?: Omit<
    UseMutationOptions<AdminProductVariant, ApiError, CreateVariantVariables>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<AdminProductVariant, ApiError, CreateVariantVariables>({
    ...options,
    mutationKey: adminProductKeys.variantCreate(),
    mutationFn: createProductVariant,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({
        queryKey: adminProductKeys.detail(variables.productId),
      });
      await queryClient.invalidateQueries({ queryKey: adminProductKeys.lists() });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

export function useUpdateProductVariant(
  options?: Omit<
    UseMutationOptions<AdminProductVariant, ApiError, UpdateVariantVariables>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<AdminProductVariant, ApiError, UpdateVariantVariables>({
    ...options,
    mutationKey: adminProductKeys.variantUpdate(),
    mutationFn: updateProductVariant,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({
        queryKey: adminProductKeys.detail(variables.productId),
      });
      await queryClient.invalidateQueries({ queryKey: adminProductKeys.lists() });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

export function useDeleteProductVariant(
  options?: Omit<
    UseMutationOptions<AdminMessageResponse, ApiError, DeleteVariantVariables>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<AdminMessageResponse, ApiError, DeleteVariantVariables>({
    ...options,
    mutationKey: adminProductKeys.variantRemove(),
    mutationFn: deleteProductVariant,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({
        queryKey: adminProductKeys.detail(variables.productId),
      });
      await queryClient.invalidateQueries({ queryKey: adminProductKeys.lists() });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
