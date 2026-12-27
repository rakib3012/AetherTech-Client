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
  UpdateStaffUserVariables,
} from "@/lib/types/adminUsersTypes";

async function updateAdminUser({
  userId,
  payload,
}: UpdateStaffUserVariables): Promise<StaffUser> {
  return apiFetch<StaffUser>(`/api/v1/admin/users/${userId}`, {
    method: "PATCH",
    scope: "admin",
    body: payload,
  });
}

export function useUpdateAdminUser(
  options?: Omit<
    UseMutationOptions<StaffUser, ApiError, UpdateStaffUserVariables>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<StaffUser, ApiError, UpdateStaffUserVariables>({
    ...options,
    mutationKey: adminUserKeys.update(),
    mutationFn: updateAdminUser,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: adminUserKeys.all });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
