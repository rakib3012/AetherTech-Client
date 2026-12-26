"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { cmsKeys } from "@/lib/hooks/api/cms/keys";
import type { Faq, FaqCreatePayload } from "@/lib/types/cmsTypes";

async function createFaq(payload: FaqCreatePayload): Promise<Faq> {
  return apiFetch<Faq>("/api/v1/admin/cms/faqs", {
    method: "POST",
    scope: "admin",
    body: payload,
  });
}

export function useCreateFaq(
  options?: Omit<
    UseMutationOptions<Faq, ApiError, FaqCreatePayload>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<Faq, ApiError, FaqCreatePayload>({
    ...options,
    mutationKey: cmsKeys.createFaq(),
    mutationFn: createFaq,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: cmsKeys.faqs() });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
