import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError, apiFetch } from "@/lib/api/client";
import { readCookieValue } from "@/lib/api/csrf";

describe("readCookieValue", () => {
  it("extracts URL-decoded cookie value", () => {
    const header = "foo=bar; aethertech_admin_csrf=token%3A123; other=1";
    expect(readCookieValue(header, "aethertech_admin_csrf")).toBe("token:123");
    expect(readCookieValue(header, "missing")).toBeNull();
  });
});

describe("apiFetch", () => {
  const originalFetch = globalThis.fetch;
  const originalDocument = globalThis.document;
  const originalApiOrigin = process.env.NEXT_PUBLIC_API_ORIGIN;

  beforeEach(() => {
    vi.restoreAllMocks();
    process.env.NEXT_PUBLIC_API_ORIGIN = "http://api.aethertech.local:8000";
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    process.env.NEXT_PUBLIC_API_ORIGIN = originalApiOrigin;
    Object.defineProperty(globalThis, "document", {
      value: originalDocument,
      configurable: true,
      writable: true,
    });
  });

  it("serializes query params skipping empty, null, undefined, and 'all'", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
    globalThis.fetch = fetchMock;

    const result = await apiFetch<{ ok: boolean }>("/api/v1/categories", {
      query: {
        page: 2,
        status: "all",
        search: "",
        category: undefined,
        parent: null,
        active: true,
      },
    });

    expect(result).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [calledUrl, calledInit] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(calledUrl).toContain("/api/v1/categories?page=2&active=true");
    expect(calledInit.credentials).toBe("include");
    expect(calledInit.method).toBe("GET");
  });

  it("serializes repeated array query params such as order export ids", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response("csv", {
        status: 200,
        headers: { "content-type": "text/csv" },
      }),
    );
    globalThis.fetch = fetchMock;

    await apiFetch<string>("/api/v1/admin/orders/export", {
      method: "GET",
      scope: "admin",
      query: { ids: [3, 7], status: "Pending" },
      responseType: "text",
    });

    const [calledUrl] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(calledUrl).toContain("/api/v1/admin/orders/export?ids=3&ids=7&status=Pending");
  });

  it("attaches the scoped CSRF header on POST mutations and omits it on GET", async () => {
    Object.defineProperty(globalThis, "document", {
      value: {
        cookie: "aethertech_admin_csrf=admin_csrf_val; aethertech_customer_csrf=cust_csrf_val",
      },
      configurable: true,
      writable: true,
    });

    const fetchMock = vi.fn().mockImplementation(() =>
      Promise.resolve(
        new Response(JSON.stringify({ message: "ok" }), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
      ),
    );
    globalThis.fetch = fetchMock;

    await apiFetch("/api/v1/admin/auth/logout", { method: "POST", scope: "admin" });
    await apiFetch("/api/v1/auth/logout", { method: "POST", scope: "customer" });
    await apiFetch("/api/v1/auth/me", { method: "GET", scope: "customer" });

    const adminHeaders = (fetchMock.mock.calls[0]?.[1] as RequestInit).headers as Record<
      string,
      string
    >;
    const customerHeaders = (fetchMock.mock.calls[1]?.[1] as RequestInit).headers as Record<
      string,
      string
    >;
    const getHeaders = (fetchMock.mock.calls[2]?.[1] as RequestInit).headers as Record<
      string,
      string
    >;

    expect(adminHeaders["X-CSRF-Token"]).toBe("admin_csrf_val");
    expect(customerHeaders["X-CSRF-Token"]).toBe("cust_csrf_val");
    expect(getHeaders["X-CSRF-Token"]).toBeUndefined();
  });

  it("parses FastAPI 422 validation errors into ApiError with fieldErrors", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          detail: [
            { loc: ["body", "phone"], msg: "Invalid Bangladesh phone number." },
          ],
        }),
        {
          status: 422,
          headers: { "content-type": "application/json" },
        },
      ),
    );

    await expect(
      apiFetch("/api/v1/auth/register", { method: "POST", body: {} }),
    ).rejects.toMatchObject({
      name: "ApiError",
      status: 422,
      code: "validation_error",
      detail: "Invalid Bangladesh phone number.",
      fieldErrors: { phone: "Invalid Bangladesh phone number." },
    });
  });

  it("throws ApiError with status 0 on network failure", async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(apiFetch("/api/v1/auth/me")).rejects.toBeInstanceOf(ApiError);
    await expect(apiFetch("/api/v1/auth/me")).rejects.toMatchObject({
      status: 0,
      code: "network_error",
    });
  });

  it("returns undefined on 204 No Content", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));

    const result = await apiFetch<void>("/api/v1/admin/categories/1", {
      method: "DELETE",
      scope: "admin",
    });
    expect(result).toBeUndefined();
  });

  it("returns text for non-JSON responses while preserving the API client request settings", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response("sku,stock\nA-1,4\n", {
        status: 200,
        headers: { "content-type": "text/csv; charset=utf-8" },
      }),
    );
    globalThis.fetch = fetchMock;

    const result = await apiFetch<string>("/api/v1/admin/inventory/export", {
      scope: "admin",
      responseType: "text",
    });

    expect(result).toBe("sku,stock\nA-1,4\n");
    const [, calledInit] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(calledInit.credentials).toBe("include");
    expect(calledInit.headers).toMatchObject({ Accept: "application/json" });
  });

  it("preserves FormData body, attaches CSRF token, and omits Content-Type header", async () => {
    Object.defineProperty(globalThis, "document", {
      value: {
        cookie: "aethertech_admin_csrf=admin_csrf_val",
      },
      configurable: true,
      writable: true,
    });

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: 1 }), {
        status: 201,
        headers: { "content-type": "application/json" },
      }),
    );
    globalThis.fetch = fetchMock;

    const formData = new FormData();
    formData.append(
      "file",
      new Blob(["hello"], { type: "image/png" }),
      "photo.png",
    );

    await apiFetch<{ id: number }>("/api/v1/admin/products/1/images", {
      method: "POST",
      scope: "admin",
      body: formData,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, calledInit] = fetchMock.mock.calls[0] as [string, RequestInit];
    const headers = calledInit.headers as Record<string, string>;

    expect(headers["Content-Type"]).toBeUndefined();
    expect(headers["content-type"]).toBeUndefined();
    expect(headers["X-CSRF-Token"]).toBe("admin_csrf_val");
    expect(calledInit.credentials).toBe("include");
    expect(calledInit.body).toBe(formData);
  });
});
