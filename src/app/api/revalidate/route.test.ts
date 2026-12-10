import { beforeEach, describe, expect, it, vi } from "vitest";

const { revalidateTag } = vi.hoisted(() => ({ revalidateTag: vi.fn() }));

vi.mock("next/cache", () => ({ revalidateTag }));

import { POST } from "@/app/api/revalidate/route";
import { STOREFRONT_TAGS } from "@/lib/api/server/storefront";

describe("storefront revalidation endpoint", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("REVALIDATE_SECRET", "test-secret");
  });

  it("rejects requests without the configured bearer secret", async () => {
    const response = await POST(
      new Request("http://localhost/api/revalidate", {
        method: "POST",
      }),
    );

    expect(response.status).toBe(401);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("returns unavailable when no revalidation secret is configured", async () => {
    vi.stubEnv("REVALIDATE_SECRET", "");
    const response = await POST(
      new Request("http://localhost/api/revalidate", {
        method: "POST",
        headers: { authorization: "Bearer test-secret" },
      }),
    );

    expect(response.status).toBe(503);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("invalidates the catalog tags after bearer authentication", async () => {
    const response = await POST(
      new Request("http://localhost/api/revalidate", {
        method: "POST",
        headers: { authorization: "Bearer test-secret" },
      }),
    );

    expect(response.status).toBe(200);
    expect(revalidateTag).toHaveBeenCalledTimes(Object.keys(STOREFRONT_TAGS).length);
  });
});
