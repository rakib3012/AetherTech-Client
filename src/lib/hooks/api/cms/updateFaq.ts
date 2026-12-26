"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { cmsKeys } from "@/lib/hooks/api/cms/keys";
import type { Faq, UpdateFaqVariables } from "@/lib/types/cmsTypes";

async function updateFaq({ faqId, payload }: UpdateFaqVariables): Promise<Faq> {
  return apiFetch<Faq>(`/api/v1/admin/cms/faqs/${faqId}`, {
    method: "PATCH",
    scope: "admin",
    body: payload,
  });
}

export function useUpdateFaq(
  options?: Omit<
    UseMutationOptions<Faq, ApiError, UpdateFaqVariables>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<Faq, ApiError, UpdateFaqVariables>({
    ...options,
    mutationKey: cmsKeys.updateFaq(),
    mutationFn: updateFaq,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: cmsKeys.faqs() });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
