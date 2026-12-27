"use client";

import {
  useMutation,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { adminUserKeys } from "@/lib/hooks/api/adminUsers/keys";
import type {
  ResetOperatorPasswordVariables,
  StaffMessageResponse,
} from "@/lib/types/adminUsersTypes";

async function resetAdminUserPassword({
  userId,
  payload,
}: ResetOperatorPasswordVariables): Promise<StaffMessageResponse> {
  return apiFetch<StaffMessageResponse>(
    `/api/v1/admin/users/${userId}/reset-password`,
    {
      method: "POST",
      scope: "admin",
      body: payload,
    },
  );
}

export function useResetAdminUserPassword(
  options?: Omit<
    UseMutationOptions<
      StaffMessageResponse,
      ApiError,
      ResetOperatorPasswordVariables
    >,
    "mutationKey" | "mutationFn"
  >,
) {
  return useMutation<
    StaffMessageResponse,
    ApiError,
    ResetOperatorPasswordVariables
  >({
    ...options,
    mutationKey: adminUserKeys.resetPassword(),
    mutationFn: resetAdminUserPassword,
  });
}
