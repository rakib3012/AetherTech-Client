"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { pushKeys } from "@/lib/hooks/api/push/keys";
import type {
  PushSubscribeRequest,
  PushSubscribeResponse,
} from "@/lib/types/pushTypes";

async function subscribeAdminPush(
  payload: PushSubscribeRequest,
): Promise<PushSubscribeResponse> {
  return apiFetch<PushSubscribeResponse>("/api/v1/admin/push/subscribe", {
    method: "POST",
    scope: "admin",
    body: payload,
  });
}

export function useSubscribeAdminPush(
  options?: Omit<
    UseMutationOptions<PushSubscribeResponse, ApiError, PushSubscribeRequest>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<PushSubscribeResponse, ApiError, PushSubscribeRequest>({
    ...options,
    mutationKey: [...pushKeys.all, "subscribe"],
    mutationFn: subscribeAdminPush,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({
        queryKey: pushKeys.config(),
      });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
