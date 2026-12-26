import type { components } from "@/lib/api/schema";

export type AdminSettings = components["schemas"]["AdminSettingsResponse"];
export type AdminSettingsUpdatePayload =
  components["schemas"]["AdminSettingsUpdateRequest"];
export type PublicSettings = components["schemas"]["PublicSettingsResponse"];
