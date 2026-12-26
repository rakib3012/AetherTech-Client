"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { cmsKeys } from "@/lib/hooks/api/cms/keys";
import type { Banner, UpdateBannerVariables } from "@/lib/types/cmsTypes";

async function updateBanner({
  bannerId,
  payload,
}: UpdateBannerVariables): Promise<Banner> {
  return apiFetch<Banner>(`/api/v1/admin/cms/banners/${bannerId}`, {
    method: "PATCH",
    scope: "admin",
    body: payload,
  });
}

export function useUpdateBanner(
  options?: Omit<
    UseMutationOptions<Banner, ApiError, UpdateBannerVariables>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<Banner, ApiError, UpdateBannerVariables>({
    ...options,
    mutationKey: cmsKeys.updateBanner(),
    mutationFn: updateBanner,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: cmsKeys.banners() });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
