import type { components } from "@/lib/api/schema";

export type OrderCreatePayload = components["schemas"]["OrderCreateRequest"];
export type OrderCreateResponse = components["schemas"]["OrderCreateResponse"];
export type OrderCreateItem = components["schemas"]["OrderCreateItemResponse"];
export type OrderTrackingResponse = components["schemas"]["OrderTrackingResponse"];
export type OrderTrackingStep = components["schemas"]["OrderTrackingStep"];
