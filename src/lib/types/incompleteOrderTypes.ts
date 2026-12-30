import type { components } from "@/lib/api/schema";

export type IncompleteOrderCaptureRequest =
  components["schemas"]["IncompleteOrderCaptureRequest"];
export type IncompleteOrderCaptureResponse =
  components["schemas"]["IncompleteOrderCaptureResponse"];
export type IncompleteOrderCartItem =
  components["schemas"]["IncompleteOrderCartItem"];
export type AdminIncompleteOrderItem =
  components["schemas"]["AdminIncompleteOrderItem"];
export type AdminIncompleteOrderListResponse =
  components["schemas"]["AdminIncompleteOrderListResponse"];
export type AdminIncompleteOrderCleanupResponse =
  components["schemas"]["AdminIncompleteOrderCleanupResponse"];

export interface AdminIncompleteOrderListParams {
  search?: string;
  page?: number;
  page_size?: number;
}
