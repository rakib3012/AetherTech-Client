import { CSRF_HEADER_NAME, getBrowserCsrfToken, type ApiScope } from "@/lib/api/csrf";
import { getApiOrigin } from "@/lib/api/env";

export type QueryParamValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | readonly (string | number)[];

export interface ApiFetchOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, QueryParamValue>;
  scope?: ApiScope;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  responseType?: "json" | "text" | "blob";
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly detail: string;
  readonly fieldErrors: Record<string, string>;

  constructor({
    status,
    code,
    detail,
    fieldErrors = {},
  }: {
    status: number;
    code: string;
    detail: string;
    fieldErrors?: Record<string, string>;
  }) {
    super(detail);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.detail = detail;
    this.fieldErrors = fieldErrors;
  }
}

function buildRequestUrl(path: string, query?: Record<string, QueryParamValue>): string {
  const base = getApiOrigin();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${base}${normalizedPath}`);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (Array.isArray(value)) {
        for (const item of value) {
          if (item === undefined || item === null || item === "" || item === "all") {
            continue;
          }
          url.searchParams.append(key, String(item));
        }
        continue;
      }
      if (value === undefined || value === null || value === "" || value === "all") {
        continue;
      }
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

function extractFastApiError(
  status: number,
  payload: unknown,
): { code: string; detail: string; fieldErrors: Record<string, string> } {
  if (typeof payload !== "object" || payload === null) {
    return { code: "http_error", detail: "Request failed.", fieldErrors: {} };
  }

  const record = payload as Record<string, unknown>;
  const code = typeof record.code === "string" ? record.code : "http_error";
  const fieldErrors: Record<string, string> = {};

  if (typeof record.field_errors === "object" && record.field_errors !== null) {
    for (const [k, v] of Object.entries(record.field_errors as Record<string, unknown>)) {
      if (typeof v === "string") {
        fieldErrors[k] = v;
      }
    }
  }

  if (typeof record.detail === "string") {
    return { code, detail: record.detail, fieldErrors };
  }

  if (Array.isArray(record.detail)) {
    const messages: string[] = [];
    for (const item of record.detail) {
      if (typeof item === "object" && item !== null) {
        const entry = item as Record<string, unknown>;
        const msg = typeof entry.msg === "string" ? entry.msg : "Invalid input.";
        messages.push(msg);
        if (Array.isArray(entry.loc) && entry.loc.length > 0) {
          const field = String(entry.loc[entry.loc.length - 1]);
          if (field && field !== "body") {
            fieldErrors[field] = msg;
          }
        }
      }
    }
    return {
      code: status === 422 ? "validation_error" : code,
      detail: messages[0] || "Validation failed.",
      fieldErrors,
    };
  }

  return { code, detail: "Request failed.", fieldErrors };
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const {
    method = "GET",
    body,
    query,
    scope = "customer",
    headers: customHeaders = {},
    signal,
    responseType = "json",
  } = options;

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...customHeaders,
  };

  let serializedBody: BodyInit | undefined;
  if (typeof FormData !== "undefined" && body instanceof FormData) {
    serializedBody = body;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    serializedBody = JSON.stringify(body);
  }

  if (method !== "GET") {
    const hasCustomCsrf = Object.keys(headers).some(
      (key) => key.toLowerCase() === CSRF_HEADER_NAME.toLowerCase(),
    );
    const csrfToken = getBrowserCsrfToken(scope);
    if (csrfToken && !hasCustomCsrf) {
      headers[CSRF_HEADER_NAME] = csrfToken;
    }
  }

  const requestUrl = buildRequestUrl(path, query);

  let response: Response;
  try {
    response = await fetch(requestUrl, {
      method,
      headers,
      body: serializedBody,
      credentials: "include",
      signal,
    });
  } catch {
    throw new ApiError({
      status: 0,
      code: "network_error",
      detail: "Could not reach the server. Check your connection and try again.",
    });
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!response.ok) {
    let parsed: unknown = null;
    if (contentType.includes("application/json")) {
      try {
        parsed = await response.json();
      } catch {
        parsed = null;
      }
    }
    const extracted = extractFastApiError(response.status, parsed);
    throw new ApiError({
      status: response.status,
      code: extracted.code,
      detail: extracted.detail,
      fieldErrors: extracted.fieldErrors,
    });
  }

  if (responseType === "text") {
    return (await response.text()) as T;
  }
  if (responseType === "blob") {
    return (await response.blob()) as T;
  }

  if (contentType.includes("application/json")) {
    try {
      return (await response.json()) as T;
    } catch {
      return null as T;
    }
  }
  return null as T;
}
