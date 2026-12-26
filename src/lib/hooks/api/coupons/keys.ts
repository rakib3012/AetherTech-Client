import type { CouponListParams } from "@/lib/types/couponTypes";

export const couponKeys = {
  all: ["coupons"] as const,
  lists: () => [...couponKeys.all, "list"] as const,
  list: (params: CouponListParams) => [...couponKeys.lists(), params] as const,
  create: () => [...couponKeys.all, "create"] as const,
  update: () => [...couponKeys.all, "update"] as const,
  remove: () => [...couponKeys.all, "remove"] as const,
};
