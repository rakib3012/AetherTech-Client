import type { StaffUserListParams } from "@/lib/types/adminUsersTypes";

export const adminUserKeys = {
  all: ["adminUsers"] as const,
  lists: () => [...adminUserKeys.all, "list"] as const,
  list: (params: StaffUserListParams) =>
    [...adminUserKeys.lists(), params] as const,
  create: () => [...adminUserKeys.all, "create"] as const,
  update: () => [...adminUserKeys.all, "update"] as const,
  resetPassword: () => [...adminUserKeys.all, "resetPassword"] as const,
};
