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
  AdminProductImage,
  DeleteProductImageVariables,
  ReorderProductImagesVariables,
  UploadProductImageVariables,
} from "@/lib/types/adminProductTypes";

async function uploadProductImage({
  productId,
  file,
}: UploadProductImageVariables): Promise<AdminProductImage> {
  const formData = new FormData();
  formData.append("file", file);
  return apiFetch<AdminProductImage>(`/api/v1/admin/products/${productId}/images`, {
    method: "POST",
    scope: "admin",
    body: formData,
  });
}

async function reorderProductImages({
  productId,
  imageIds,
}: ReorderProductImagesVariables): Promise<AdminProductImage[]> {
  return apiFetch<AdminProductImage[]>(
    `/api/v1/admin/products/${productId}/images/reorder`,
    {
      method: "PATCH",
      scope: "admin",
      body: { image_ids: imageIds },
    },
  );
}

async function deleteProductImage({
  productId,
  imageId,
}: DeleteProductImageVariables): Promise<AdminMessageResponse> {
  return apiFetch<AdminMessageResponse>(
    `/api/v1/admin/products/${productId}/images/${imageId}`,
    {
      method: "DELETE",
      scope: "admin",
    },
  );
}

export function useUploadProductImage(
  options?: Omit<
    UseMutationOptions<AdminProductImage, ApiError, UploadProductImageVariables>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<AdminProductImage, ApiError, UploadProductImageVariables>({
    ...options,
    mutationKey: adminProductKeys.imageUpload(),
    mutationFn: uploadProductImage,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({
        queryKey: adminProductKeys.detail(variables.productId),
      });
      await queryClient.invalidateQueries({ queryKey: adminProductKeys.lists() });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

export function useReorderProductImages(
  options?: Omit<
    UseMutationOptions<
      AdminProductImage[],
      ApiError,
      ReorderProductImagesVariables
    >,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<AdminProductImage[], ApiError, ReorderProductImagesVariables>(
    {
      ...options,
      mutationKey: adminProductKeys.imageReorder(),
      mutationFn: reorderProductImages,
      onSuccess: async (data, variables, onMutateResult, context) => {
        await queryClient.invalidateQueries({
          queryKey: adminProductKeys.detail(variables.productId),
        });
        await queryClient.invalidateQueries({ queryKey: adminProductKeys.lists() });
        await options?.onSuccess?.(data, variables, onMutateResult, context);
      },
    },
  );
}

export function useDeleteProductImage(
  options?: Omit<
    UseMutationOptions<AdminMessageResponse, ApiError, DeleteProductImageVariables>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<AdminMessageResponse, ApiError, DeleteProductImageVariables>({
    ...options,
    mutationKey: adminProductKeys.imageRemove(),
    mutationFn: deleteProductImage,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({
        queryKey: adminProductKeys.detail(variables.productId),
      });
      await queryClient.invalidateQueries({ queryKey: adminProductKeys.lists() });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
