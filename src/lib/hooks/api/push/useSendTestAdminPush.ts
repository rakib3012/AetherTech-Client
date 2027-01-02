"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { pushKeys } from "@/lib/hooks/api/push/keys";
import type { PushTestResponse } from "@/lib/types/pushTypes";

async function sendTestAdminPush(): Promise<PushTestResponse> {
  return apiFetch<PushTestResponse>("/api/v1/admin/push/test", {
    method: "POST",
    scope: "admin",
  });
}

export function useSendTestAdminPush(
  options?: Omit<
    UseMutationOptions<PushTestResponse, ApiError, void>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<PushTestResponse, ApiError, void>({
    ...options,
    mutationKey: [...pushKeys.all, "test"],
    mutationFn: sendTestAdminPush,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({
        queryKey: pushKeys.config(),
      });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
