import { cookies } from "next/headers";
import { cache } from "react";

import { ADMIN_AUTH_COOKIE } from "@/lib/api/csrf";
import { getInternalApiUrl } from "@/lib/api/env";
import type { AdminUser } from "@/lib/types/adminAuthTypes";

export type ServerAdminSessionResult =
  | { status: "authenticated"; admin: AdminUser }
  | { status: "unauthenticated" }
  | { status: "error" };

export const getServerAdminSession = cache(async (): Promise<ServerAdminSessionResult> => {
  const cookieStore = await cookies();
  const adminToken = cookieStore.get(ADMIN_AUTH_COOKIE)?.value;
  if (!adminToken) {
    return { status: "unauthenticated" };
  }

  try {
    const response = await fetch(`${getInternalApiUrl()}/api/v1/admin/auth/me`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Cookie: `${ADMIN_AUTH_COOKIE}=${encodeURIComponent(adminToken)}`,
      },
      cache: "no-store",
    });

    if (response.status === 401 || response.status === 403) {
      return { status: "unauthenticated" };
    }
    if (!response.ok) {
      return { status: "error" };
    }

    const admin = (await response.json()) as AdminUser;
    return { status: "authenticated", admin };
  } catch {
    return { status: "error" };
  }
});
