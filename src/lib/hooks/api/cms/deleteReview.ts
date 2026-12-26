"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { cmsKeys } from "@/lib/hooks/api/cms/keys";
import type { CmsDeleteResponse } from "@/lib/types/cmsTypes";

async function deleteReview(reviewId: number): Promise<CmsDeleteResponse> {
  return apiFetch<CmsDeleteResponse>(`/api/v1/admin/cms/reviews/${reviewId}`, {
    method: "DELETE",
    scope: "admin",
  });
}

export function useDeleteReview(
  options?: Omit<
    UseMutationOptions<CmsDeleteResponse, ApiError, number>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<CmsDeleteResponse, ApiError, number>({
    ...options,
    mutationKey: cmsKeys.deleteReview(),
    mutationFn: deleteReview,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: cmsKeys.reviews() });
      await queryClient.invalidateQueries({ queryKey: cmsKeys.publicReviews() });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
