"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { cmsKeys } from "@/lib/hooks/api/cms/keys";
import type { Banner, BannerCreatePayload } from "@/lib/types/cmsTypes";

async function createBanner(payload: BannerCreatePayload): Promise<Banner> {
  return apiFetch<Banner>("/api/v1/admin/cms/banners", {
    method: "POST",
    scope: "admin",
    body: payload,
  });
}

export function useCreateBanner(
  options?: Omit<
    UseMutationOptions<Banner, ApiError, BannerCreatePayload>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<Banner, ApiError, BannerCreatePayload>({
    ...options,
    mutationKey: cmsKeys.createBanner(),
    mutationFn: createBanner,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: cmsKeys.banners() });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
