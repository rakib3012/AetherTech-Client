"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { pushKeys } from "@/lib/hooks/api/push/keys";
import type {
  PushSubscribeResponse,
  PushUnsubscribeRequest,
} from "@/lib/types/pushTypes";

async function unsubscribeAdminPush(
  payload: PushUnsubscribeRequest,
): Promise<PushSubscribeResponse> {
  return apiFetch<PushSubscribeResponse>("/api/v1/admin/push/subscribe", {
    method: "DELETE",
    scope: "admin",
    body: payload,
  });
}

export function useUnsubscribeAdminPush(
  options?: Omit<
    UseMutationOptions<PushSubscribeResponse, ApiError, PushUnsubscribeRequest>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<PushSubscribeResponse, ApiError, PushUnsubscribeRequest>({
    ...options,
    mutationKey: [...pushKeys.all, "unsubscribe"],
    mutationFn: unsubscribeAdminPush,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({
        queryKey: pushKeys.config(),
      });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
