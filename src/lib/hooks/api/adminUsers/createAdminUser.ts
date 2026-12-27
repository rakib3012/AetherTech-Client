"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { adminUserKeys } from "@/lib/hooks/api/adminUsers/keys";
import type {
  StaffUser,
  StaffUserCreatePayload,
} from "@/lib/types/adminUsersTypes";

async function createAdminUser(
  payload: StaffUserCreatePayload,
): Promise<StaffUser> {
  return apiFetch<StaffUser>("/api/v1/admin/users", {
    method: "POST",
    scope: "admin",
    body: payload,
  });
}

export function useCreateAdminUser(
  options?: Omit<
    UseMutationOptions<StaffUser, ApiError, StaffUserCreatePayload>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<StaffUser, ApiError, StaffUserCreatePayload>({
    ...options,
    mutationKey: adminUserKeys.create(),
    mutationFn: createAdminUser,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: adminUserKeys.all });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
