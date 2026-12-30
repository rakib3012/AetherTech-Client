import type { components, paths } from "@/lib/api/schema";

export type AdminOrderStatus = components["schemas"]["AdminOrderDetailResponse"]["status"];
export type AdminOrderListItem = components["schemas"]["AdminOrderListItem"];
export type AdminOrderListResponse = components["schemas"]["AdminOrderListResponse"];
export type AdminOrderDetail = components["schemas"]["AdminOrderDetailResponse"];
export type AdminOrderItem = components["schemas"]["AdminOrderItemResponse"];
export type AdminOrderNote = components["schemas"]["AdminOrderNoteResponse"];
export type AdminOrderCallLog = components["schemas"]["AdminOrderCallLogResponse"];
export type AdminOrderCallLogCreatePayload =
  components["schemas"]["AdminOrderCallLogCreateRequest"];
export type AdminOrderCallLogOutcome =
  components["schemas"]["AdminOrderCallLogResponse"]["outcome"];
export type AdminOrderTimelineEvent =
  components["schemas"]["AdminOrderTimelineEventResponse"];
export type AdminOrderReturn = components["schemas"]["AdminOrderReturnResponse"];
export type AdminOrderRiskReason = components["schemas"]["AdminOrderRiskReason"];
export type AdminOrderRiskAssessmentResponse =
  components["schemas"]["AdminOrderRiskAssessmentResponse"];
export type AdminOrderDeliveryTrustResponse =
  components["schemas"]["AdminOrderDeliveryTrustResponse"];
export type AdminOrderLinkedDuplicateResponse =
  components["schemas"]["AdminOrderLinkedDuplicateResponse"];
export type AdminOrderDuplicateMergeRequest =
  components["schemas"]["AdminOrderDuplicateMergeRequest"];
export type AdminOrderDuplicateCancelRequest =
  components["schemas"]["AdminOrderDuplicateCancelRequest"];

export type AdminOrderListParams = NonNullable<
  paths["/api/v1/admin/orders"]["get"]["parameters"]["query"]
>;
export type AdminOrderExportParams = NonNullable<
  paths["/api/v1/admin/orders/export"]["get"]["parameters"]["query"]
>;

export type AdminOrderStatusPayload = components["schemas"]["AdminOrderStatusUpdateRequest"];
export type AdminOrderEditPayload = components["schemas"]["AdminOrderEditRequest"];
export type AdminOrderNotePayload = components["schemas"]["AdminOrderNoteCreateRequest"];
export type AdminOrderReturnCreatePayload =
  components["schemas"]["AdminOrderReturnCreateRequest"];
export type AdminOrderReturnUpdatePayload =
  components["schemas"]["AdminOrderReturnUpdateRequest"];
export type AdminOrderCustomCreatePayload =
  components["schemas"]["AdminOrderCustomCreateRequest"];
export type AdminOrderCustomItemPayload =
  components["schemas"]["AdminOrderCustomItemRequest"];
export type AdminOrderMessageResponse = components["schemas"]["MessageResponse"];

export type AdminOrderReturnReason = components["schemas"]["AdminOrderReturnResponse"]["reason"];
export type AdminOrderReturnOutcome =
  components["schemas"]["AdminOrderReturnResponse"]["outcome"];
export type AdminOrderDeliveryZone = AdminOrderCustomCreatePayload["delivery_zone"];
export type AdminOrderDeliveryReason = AdminOrderDetail["delivery_reason"];
