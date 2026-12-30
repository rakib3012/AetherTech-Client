import { apiFetch } from "@/lib/api/client";
import type {
  IncompleteOrderCaptureRequest,
  IncompleteOrderCaptureResponse,
} from "@/lib/types/incompleteOrderTypes";

export async function captureIncompleteOrder(
  payload: IncompleteOrderCaptureRequest,
): Promise<boolean> {
  try {
    const response = await apiFetch<IncompleteOrderCaptureResponse>(
      "/api/v1/incomplete-orders",
      {
        method: "POST",
        scope: "customer",
        body: payload,
      },
    );
    return Boolean(response?.saved);
  } catch {
    // Background capture must never disrupt storefront checkout UX (e.g. 429 or transient errors).
    return false;
  }
}
