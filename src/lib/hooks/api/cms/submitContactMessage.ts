"use client";

import {
  useMutation,
  type UseMutationOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { cmsKeys } from "@/lib/hooks/api/cms/keys";
import type {
  ContactMessageCreatePayload,
  ContactMessageCreateResponse,
} from "@/lib/types/cmsTypes";

async function postContactMessage(
  payload: ContactMessageCreatePayload,
): Promise<ContactMessageCreateResponse> {
  return apiFetch<ContactMessageCreateResponse>("/api/v1/contact-messages", {
    method: "POST",
    scope: "customer",
    body: payload,
  });
}

export function useSubmitContactMessage(
  options?: Omit<
    UseMutationOptions<
      ContactMessageCreateResponse,
      ApiError,
      ContactMessageCreatePayload
    >,
    "mutationKey" | "mutationFn"
  >,
) {
  return useMutation<
    ContactMessageCreateResponse,
    ApiError,
    ContactMessageCreatePayload
  >({
    ...options,
    mutationKey: cmsKeys.submitContact(),
    mutationFn: postContactMessage,
  });
}
