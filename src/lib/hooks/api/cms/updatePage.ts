"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { cmsKeys } from "@/lib/hooks/api/cms/keys";
import type { CmsPage, UpdatePageVariables } from "@/lib/types/cmsTypes";

async function updatePage({
  slug,
  payload,
}: UpdatePageVariables): Promise<CmsPage> {
  return apiFetch<CmsPage>(
    `/api/v1/admin/cms/pages/${encodeURIComponent(slug)}`,
    {
      method: "PATCH",
      scope: "admin",
      body: payload,
    },
  );
}

export function useUpdatePage(
  options?: Omit<
    UseMutationOptions<CmsPage, ApiError, UpdatePageVariables>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<CmsPage, ApiError, UpdatePageVariables>({
    ...options,
    mutationKey: cmsKeys.updatePage(),
    mutationFn: updatePage,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: cmsKeys.pages() });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
