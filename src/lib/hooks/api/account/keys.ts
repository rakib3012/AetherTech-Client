import type { CustomerOrderListParams } from "@/lib/types/accountTypes";

export const accountKeys = {
  all: ["account"] as const,
  updateProfile: () => [...accountKeys.all, "updateProfile"] as const,
  addresses: () => [...accountKeys.all, "addresses"] as const,
  createAddress: () => [...accountKeys.all, "createAddress"] as const,
  updateAddress: () => [...accountKeys.all, "updateAddress"] as const,
  deleteAddress: () => [...accountKeys.all, "deleteAddress"] as const,
  orderLists: () => [...accountKeys.all, "orders", "list"] as const,
  orderList: (params: CustomerOrderListParams) =>
    [...accountKeys.orderLists(), params] as const,
  orderDetails: () => [...accountKeys.all, "orders", "detail"] as const,
  orderDetail: (orderNumber: string) =>
    [...accountKeys.orderDetails(), orderNumber] as const,
  requestCancel: () => [...accountKeys.all, "orders", "requestCancel"] as const,
};
