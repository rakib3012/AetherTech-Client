import { NextResponse, type NextRequest } from "next/server";

import { ADMIN_AUTH_COOKIE, CUSTOMER_AUTH_COOKIE } from "@/lib/api/csrf";

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname.startsWith("/admin")) {
    const isAdminPublicRoute =
      pathname === "/admin/login" || pathname === "/admin/forbidden";
    const hasAdminCookie = Boolean(request.cookies.get(ADMIN_AUTH_COOKIE)?.value);

    if (!isAdminPublicRoute && !hasAdminCookie) {
      const loginUrl = new URL("/admin/login", request.url);
      const nextTarget = `${pathname}${search}`;
      if (nextTarget !== "/admin") {
        loginUrl.searchParams.set("next", nextTarget);
      }
      return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
  }

  if (pathname.startsWith("/account")) {
    const hasCustomerCookie = Boolean(request.cookies.get(CUSTOMER_AUTH_COOKIE)?.value);
    if (!hasCustomerCookie) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/account/:path*"],
};
