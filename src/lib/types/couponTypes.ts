import type { components } from "@/lib/api/schema";

export type Coupon = components["schemas"]["CouponResponse"];
export type CouponListResponse = components["schemas"]["CouponListResponse"];
export type CouponCreatePayload = components["schemas"]["CouponCreateRequest"];
export type CouponUpdatePayload = components["schemas"]["CouponUpdateRequest"];
export type CouponDeleteResponse = components["schemas"]["MessageResponse"];

export interface CouponListParams {
  page?: number;
  page_size?: number;
  search?: string;
  is_active?: boolean | "all";
}

export interface UpdateCouponVariables {
  couponId: number;
  payload: CouponUpdatePayload;
}
