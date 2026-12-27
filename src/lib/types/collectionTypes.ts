import type { components } from "@/lib/api/schema";

export type AdminCollection = components["schemas"]["CollectionResponse"];
export type AdminCollectionDetail = components["schemas"]["CollectionDetailResponse"];
export type AdminCollectionListResponse = components["schemas"]["CollectionListResponse"];
export type AdminCollectionCreatePayload = components["schemas"]["CollectionCreateRequest"];
export type AdminCollectionUpdatePayload = components["schemas"]["CollectionUpdateRequest"];
export type AdminCollectionProductsAssignPayload =
  components["schemas"]["CollectionProductsAssignRequest"];
export type AdminCollectionProductSummary =
  components["schemas"]["CollectionProductSummaryResponse"];
export type AdminCollectionDeleteResponse = components["schemas"]["MessageResponse"];

export interface AdminCollectionListParams {
  page?: number;
  page_size?: number;
  search?: string;
  is_active?: boolean | "all";
  show_on_home?: boolean | "all";
}

export interface UpdateCollectionVariables {
  collectionId: number;
  payload: AdminCollectionUpdatePayload;
}

export interface AssignCollectionProductsVariables {
  collectionId: number;
  payload: AdminCollectionProductsAssignPayload;
}
