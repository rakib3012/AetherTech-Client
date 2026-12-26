import type { components, paths } from "@/lib/api/schema";

export type CustomerProfileUpdatePayload =
  components["schemas"]["CustomerProfileUpdateRequest"];

export type CustomerAddress = components["schemas"]["AddressResponse"];
export type CustomerAddressCreatePayload =
  components["schemas"]["AddressCreateRequest"];
export type CustomerAddressUpdatePayload =
  components["schemas"]["AddressUpdateRequest"];

export type CustomerOrderListParams = NonNullable<
  paths["/api/v1/me/orders"]["get"]["parameters"]["query"]
>;

export type CustomerOrderSummary =
  components["schemas"]["CustomerOrderSummaryItem"];
export type CustomerOrderListResponse =
  components["schemas"]["CustomerOrderListResponse"];
export type CustomerOrderDetail =
  components["schemas"]["CustomerOrderDetailResponse"];
export type CustomerOrderItem =
  components["schemas"]["CustomerOrderItemResponse"];
export type CustomerOrderTimelineEntry =
  components["schemas"]["CustomerOrderTimelineEntry"];

export type CustomerCancelRequestPayload =
  components["schemas"]["CustomerCancelRequestPayload"];
export type CustomerCancelRequestResponse =
  components["schemas"]["CustomerCancelRequestResponse"];
