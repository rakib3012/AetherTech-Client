import type { AdminCollectionListParams } from "@/lib/types/collectionTypes";

export const collectionKeys = {
  all: ["adminCollections"] as const,
  lists: () => [...collectionKeys.all, "list"] as const,
  list: (params: AdminCollectionListParams) =>
    [...collectionKeys.lists(), params] as const,
  details: () => [...collectionKeys.all, "detail"] as const,
  detail: (collectionId: number) =>
    [...collectionKeys.details(), collectionId] as const,
  create: () => [...collectionKeys.all, "create"] as const,
  update: () => [...collectionKeys.all, "update"] as const,
  remove: () => [...collectionKeys.all, "remove"] as const,
  assignProducts: () => [...collectionKeys.all, "assignProducts"] as const,
};
