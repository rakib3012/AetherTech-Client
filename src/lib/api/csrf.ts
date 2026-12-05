export type ApiScope = "customer" | "admin";

export const CSRF_HEADER_NAME = "X-CSRF-Token";
export const CUSTOMER_CSRF_COOKIE = "aethertech_customer_csrf";
export const ADMIN_CSRF_COOKIE = "aethertech_admin_csrf";
export const CUSTOMER_AUTH_COOKIE = "aethertech_customer_token";
export const ADMIN_AUTH_COOKIE = "aethertech_admin_token";

export function getCsrfCookieName(scope: ApiScope): string {
  return scope === "admin" ? ADMIN_CSRF_COOKIE : CUSTOMER_CSRF_COOKIE;
}

export function readCookieValue(cookieHeader: string, name: string): string | null {
  const prefix = `${name}=`;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      const raw = trimmed.slice(prefix.length);
      try {
        return decodeURIComponent(raw);
      } catch {
        return raw;
      }
    }
  }
  return null;
}

export function getBrowserCsrfToken(scope: ApiScope): string | null {
  if (typeof document === "undefined") {
    return null;
  }
  return readCookieValue(document.cookie, getCsrfCookieName(scope));
}
