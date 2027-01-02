export const backupKeys = {
  all: ["admin-backups"] as const,
  overview: () => [...backupKeys.all, "overview"] as const,
  run: () => [...backupKeys.all, "run"] as const,
};
