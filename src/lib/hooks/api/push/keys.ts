export const pushKeys = {
  all: ["admin", "push"] as const,
  config: () => [...pushKeys.all, "config"] as const,
};
