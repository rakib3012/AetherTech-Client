export const settingsKeys = {
  all: ["admin-settings"] as const,
  admin: () => [...settingsKeys.all, "detail"] as const,
  update: () => [...settingsKeys.all, "update"] as const,
};
