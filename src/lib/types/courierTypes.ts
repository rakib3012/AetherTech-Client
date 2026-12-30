import type { components, paths } from "@/lib/api/schema";

export type ConsignmentRead = components["schemas"]["ConsignmentRead"];
export type CourierEventRead = components["schemas"]["CourierEventRead"];
export type ConsignmentListItem = components["schemas"]["ConsignmentListItem"];
export type ConsignmentCodSummary =
  components["schemas"]["ConsignmentCodSummary"];
export type ConsignmentListResponse =
  components["schemas"]["ConsignmentListResponse"];
export type ReconcileConsignmentRequest =
  components["schemas"]["ReconcileConsignmentRequest"];
export type SyncActiveResponse = components["schemas"]["SyncActiveResponse"];

export type ConsignmentListParams = NonNullable<
  paths["/api/v1/admin/courier/consignments"]["get"]["parameters"]["query"]
>;
export type ReconciledFilter = NonNullable<ConsignmentListParams["reconciled"]>;
