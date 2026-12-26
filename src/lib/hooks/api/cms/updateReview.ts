"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { cmsKeys } from "@/lib/hooks/api/cms/keys";
import type { AdminReview, UpdateReviewVariables } from "@/lib/types/cmsTypes";

async function updateReview({
  reviewId,
  payload,
}: UpdateReviewVariables): Promise<AdminReview> {
  return apiFetch<AdminReview>(`/api/v1/admin/cms/reviews/${reviewId}`, {
    method: "PATCH",
    scope: "admin",
    body: payload,
  });
}

export function useUpdateReview(
  options?: Omit<
    UseMutationOptions<AdminReview, ApiError, UpdateReviewVariables>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<AdminReview, ApiError, UpdateReviewVariables>({
    ...options,
    mutationKey: cmsKeys.updateReview(),
    mutationFn: updateReview,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: cmsKeys.reviews() });
      await queryClient.invalidateQueries({ queryKey: cmsKeys.publicReviews() });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
