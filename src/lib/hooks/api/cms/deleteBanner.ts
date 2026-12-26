"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { cmsKeys } from "@/lib/hooks/api/cms/keys";
import type { CmsDeleteResponse } from "@/lib/types/cmsTypes";

async function deleteBanner(bannerId: number): Promise<CmsDeleteResponse> {
  return apiFetch<CmsDeleteResponse>(`/api/v1/admin/cms/banners/${bannerId}`, {
    method: "DELETE",
    scope: "admin",
  });
}

export function useDeleteBanner(
  options?: Omit<
    UseMutationOptions<CmsDeleteResponse, ApiError, number>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<CmsDeleteResponse, ApiError, number>({
    ...options,
    mutationKey: cmsKeys.deleteBanner(),
    mutationFn: deleteBanner,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: cmsKeys.banners() });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
