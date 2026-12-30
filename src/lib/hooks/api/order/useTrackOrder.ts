"use client";

import { useMutation, type UseMutationOptions } from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { orderKeys } from "@/lib/hooks/api/order/keys";
import type { OrderTrackingResponse } from "@/lib/types/orderTypes";

export interface TrackOrderVariables {
  order_number: string;
  phone: string;
}

async function trackOrder({
  order_number,
  phone,
}: TrackOrderVariables): Promise<OrderTrackingResponse> {
  return apiFetch<OrderTrackingResponse>("/api/v1/orders/track", {
    method: "GET",
    scope: "customer",
    query: {
      order_number: order_number.trim(),
      phone: phone.trim(),
    },
  });
}

export function useTrackOrder(
  options?: Omit<
    UseMutationOptions<OrderTrackingResponse, ApiError, TrackOrderVariables>,
    "mutationKey" | "mutationFn" | "retry"
  >,
) {
  return useMutation<OrderTrackingResponse, ApiError, TrackOrderVariables>({
    ...options,
    mutationKey: orderKeys.track(),
    mutationFn: trackOrder,
    // Never auto-retry 404/429 tracking lookups to avoid burning the rate limit.
    retry: false,
  });
}
