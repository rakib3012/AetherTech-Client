import { describe, expect, it } from "vitest";

import { resolveMediaUrl } from "@/lib/api/media";

describe("resolveMediaUrl", () => {
  it("returns null for empty or blank inputs", () => {
    expect(resolveMediaUrl(null)).toBeNull();
    expect(resolveMediaUrl(undefined)).toBeNull();
    expect(resolveMediaUrl("")).toBeNull();
    expect(resolveMediaUrl("   ")).toBeNull();
  });

  it("keeps relative /media/ paths as-is", () => {
    expect(resolveMediaUrl("/media/products/4/abc.webp")).toBe(
      "/media/products/4/abc.webp",
    );
    expect(resolveMediaUrl("  /media/products/4/abc.webp  ")).toBe(
      "/media/products/4/abc.webp",
    );
  });

  it("rewrites absolute backend /media/ URLs to relative /media/ paths", () => {
    expect(
      resolveMediaUrl("http://api.aethertech.local:8000/media/products/4/abc.webp"),
    ).toBe("/media/products/4/abc.webp");
    expect(
      resolveMediaUrl("http://localhost:8000/media/products/4/abc.webp"),
    ).toBe("/media/products/4/abc.webp");
    expect(
      resolveMediaUrl("https://api.aethertech.local/media/products/4/abc.webp"),
    ).toBe("/media/products/4/abc.webp");
  });

  it("leaves external CDN / R2 / S3 URLs unchanged", () => {
    expect(
      resolveMediaUrl("https://cdn.aethertech.com/products/4/abc.webp"),
    ).toBe("https://cdn.aethertech.com/products/4/abc.webp");
    expect(
      resolveMediaUrl("https://pub-12345.r2.dev/products/4/abc.webp"),
    ).toBe("https://pub-12345.r2.dev/products/4/abc.webp");
  });
});
