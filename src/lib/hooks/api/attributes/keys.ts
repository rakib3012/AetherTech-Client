import type { AttributeListParams } from "@/lib/types/catalogAdminTypes";

export const attributeKeys = {
  all: ["adminAttributes"] as const,
  lists: () => [...attributeKeys.all, "list"] as const,
  list: (params: AttributeListParams) =>
    [...attributeKeys.lists(), params] as const,
  create: () => [...attributeKeys.all, "create"] as const,
  update: () => [...attributeKeys.all, "update"] as const,
  remove: () => [...attributeKeys.all, "remove"] as const,
};
