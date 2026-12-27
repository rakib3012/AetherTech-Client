import { describe, expect, it } from "vitest";

import { adminCollectionFormSchema } from "@/lib/validation/adminCollectionSchemas";

const validCollectionInput = {
  name: "Eid Gaming Deals",
  slug: "eid-gaming-deals",
  banner_url: "https://cdn.example.com/banners/eid.webp",
  description: "Curated gaming accessories for Eid.",
  starts_at: "2026-03-20T00:00",
  ends_at: "2026-04-05T23:59",
  is_active: true,
  show_on_home: true,
  home_position: "1",
  seo_title: "Eid Gaming Deals | AetherTech",
  seo_description: "Shop curated gaming peripherals with nationwide COD.",
};

describe("adminCollectionSchemas", () => {
  it("accepts a valid collection payload", () => {
    const result = adminCollectionFormSchema.safeParse(validCollectionInput);
    expect(result.success).toBe(true);
  });

  it("allows blank optional schedule and SEO fields", () => {
    const result = adminCollectionFormSchema.safeParse({
      ...validCollectionInput,
      slug: "",
      banner_url: "",
      description: "",
      starts_at: "",
      ends_at: "",
      seo_title: "",
      seo_description: "",
    });
    expect(result.success).toBe(true);
  });

  it("rejects ends_at earlier than starts_at", () => {
    const result = adminCollectionFormSchema.safeParse({
      ...validCollectionInput,
      starts_at: "2026-04-10T10:00",
      ends_at: "2026-04-01T10:00",
    });
    expect(result.success).toBe(false);
  });

  it("rejects short names and negative home_position", () => {
    expect(
      adminCollectionFormSchema.safeParse({
        ...validCollectionInput,
        name: "A",
      }).success,
    ).toBe(false);

    expect(
      adminCollectionFormSchema.safeParse({
        ...validCollectionInput,
        home_position: "-1",
      }).success,
    ).toBe(false);
  });
});
