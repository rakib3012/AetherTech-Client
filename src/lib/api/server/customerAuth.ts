import { cookies } from "next/headers";
import { cache } from "react";

import { CUSTOMER_AUTH_COOKIE } from "@/lib/api/csrf";
import { getInternalApiUrl } from "@/lib/api/env";
import type { CustomerUser } from "@/lib/types/authTypes";

export type ServerCustomerSessionResult =
  | { status: "authenticated"; customer: CustomerUser }
  | { status: "unauthenticated" }
  | { status: "error" };

export const getServerCustomerSession = cache(async (): Promise<ServerCustomerSessionResult> => {
  const cookieStore = await cookies();
  const customerToken = cookieStore.get(CUSTOMER_AUTH_COOKIE)?.value;
  if (!customerToken) {
    return { status: "unauthenticated" };
  }

  try {
    const response = await fetch(`${getInternalApiUrl()}/api/v1/auth/me`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Cookie: `${CUSTOMER_AUTH_COOKIE}=${encodeURIComponent(customerToken)}`,
      },
      cache: "no-store",
    });

    if (response.status === 401 || response.status === 403) {
      return { status: "unauthenticated" };
    }
    if (!response.ok) {
      return { status: "error" };
    }

    const customer = (await response.json()) as CustomerUser;
    return { status: "authenticated", customer };
  } catch {
    return { status: "error" };
  }
});
