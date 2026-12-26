"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { cmsKeys } from "@/lib/hooks/api/cms/keys";
import type { AdminReview, ReviewCreatePayload } from "@/lib/types/cmsTypes";

async function createReview(
  payload: ReviewCreatePayload,
): Promise<AdminReview> {
  return apiFetch<AdminReview>("/api/v1/admin/cms/reviews", {
    method: "POST",
    scope: "admin",
    body: payload,
  });
}

export function useCreateReview(
  options?: Omit<
    UseMutationOptions<AdminReview, ApiError, ReviewCreatePayload>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<AdminReview, ApiError, ReviewCreatePayload>({
    ...options,
    mutationKey: cmsKeys.createReview(),
    mutationFn: createReview,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: cmsKeys.reviews() });
      await queryClient.invalidateQueries({ queryKey: cmsKeys.publicReviews() });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
