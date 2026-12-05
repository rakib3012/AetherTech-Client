import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { ADMIN_AUTH_COOKIE, CUSTOMER_AUTH_COOKIE } from "@/lib/api/csrf";
import { proxy } from "@/proxy";

function makeRequest(path: string, cookies: Record<string, string> = {}): NextRequest {
  const cookieHeader = Object.entries(cookies)
    .map(([k, v]) => `${k}=${v}`)
    .join("; ");
  return new NextRequest(`http://localhost:3000${path}`, {
    headers: cookieHeader ? { cookie: cookieHeader } : undefined,
  });
}

describe("proxy route gating", () => {
  it("redirects unauthenticated /admin requests to /admin/login", () => {
    const res = proxy(makeRequest("/admin"));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://localhost:3000/admin/login");
  });

  it("preserves next query parameter for nested admin routes", () => {
    const res = proxy(makeRequest("/admin/categories?page=2"));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(
      "http://localhost:3000/admin/login?next=%2Fadmin%2Fcategories%3Fpage%3D2",
    );
  });

  it("does not loop when visiting /admin/login with a stale admin cookie", () => {
    const res = proxy(
      makeRequest("/admin/login?reason=expired", { [ADMIN_AUTH_COOKIE]: "stale-jwt" }),
    );
    expect(res.status).toBe(200);
    expect(res.headers.get("location")).toBeNull();
  });

  it("keeps admin and customer cookies isolated on /account routes", () => {
    const adminOnlyRes = proxy(
      makeRequest("/account/orders", { [ADMIN_AUTH_COOKIE]: "admin-jwt" }),
    );
    expect(adminOnlyRes.status).toBe(307);
    expect(adminOnlyRes.headers.get("location")).toBe(
      "http://localhost:3000/login?next=%2Faccount%2Forders",
    );

    const customerRes = proxy(
      makeRequest("/account/orders", { [CUSTOMER_AUTH_COOKIE]: "cust-jwt" }),
    );
    expect(customerRes.status).toBe(200);
    expect(customerRes.headers.get("location")).toBeNull();
  });
});
