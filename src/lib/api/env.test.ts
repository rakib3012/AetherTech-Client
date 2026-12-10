import { afterEach, describe, expect, it } from "vitest";

import { getSiteUrl } from "@/lib/api/env";

describe("getSiteUrl", () => {
  const originalSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  afterEach(() => {
    if (originalSiteUrl === undefined) {
      delete process.env.NEXT_PUBLIC_SITE_URL;
    } else {
      process.env.NEXT_PUBLIC_SITE_URL = originalSiteUrl;
    }
  });

  it("requires NEXT_PUBLIC_SITE_URL instead of falling back to localhost", () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;

    expect(() => getSiteUrl()).toThrow(
      "NEXT_PUBLIC_SITE_URL environment variable is not configured.",
    );
  });

  it("trims configured URLs and trailing slashes", () => {
    process.env.NEXT_PUBLIC_SITE_URL = " https://shop.example/// ";

    expect(getSiteUrl()).toBe("https://shop.example");
  });
});
