import { cache } from "react";

import { getInternalApiUrl } from "@/lib/api/env";
import type { PublicSettings } from "@/lib/types/settingsTypes";

export const getPublicSettings = cache(
  async (): Promise<PublicSettings | null> => {
    try {
      const response = await fetch(
        `${getInternalApiUrl()}/api/v1/settings/public`,
        {
          headers: { Accept: "application/json" },
          cache: "no-store",
        },
      );
      if (!response.ok) return null;
      return (await response.json()) as PublicSettings;
    } catch {
      return null;
    }
  },
);
