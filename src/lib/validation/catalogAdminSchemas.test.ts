import { describe, expect, it } from "vitest";

import {
  attributeFormSchema,
  brandFormSchema,
  categoryFormSchema,
  parseAttributeOptions,
} from "@/lib/validation/catalogAdminSchemas";

describe("catalogAdminSchemas", () => {
  it("validates a valid category form with optional fields blank", () => {
    const result = categoryFormSchema.safeParse({
      name: "Gaming Laptops",
      slug: "",
      parent_id: "",
      image_url: "",
      sort_order: "0",
      is_active: true,
    });
    expect(result.success).toBe(true);
  });

  it("rejects category with invalid slug or negative sort order", () => {
    expect(
      categoryFormSchema.safeParse({
        name: "Monitors",
        slug: "Bad Slug!",
        parent_id: "2",
        image_url: "https://cdn.example.com/monitors.webp",
        sort_order: "1",
        is_active: true,
      }).success,
    ).toBe(false);

    expect(
      categoryFormSchema.safeParse({
        name: "Monitors",
        slug: "monitors",
        parent_id: "",
        image_url: "",
        sort_order: "-1",
        is_active: true,
      }).success,
    ).toBe(false);
  });

  it("validates brand form and rejects short names or invalid image URLs", () => {
    expect(
      brandFormSchema.safeParse({
        name: "ASUS ROG",
        slug: "asus-rog",
        image_url: "https://cdn.example.com/asus.png",
        sort_order: "5",
        is_active: true,
      }).success,
    ).toBe(true);

    expect(
      brandFormSchema.safeParse({
        name: "A",
        slug: "",
        image_url: "",
        sort_order: "0",
        is_active: true,
      }).success,
    ).toBe(false);

    expect(
      brandFormSchema.safeParse({
        name: "Logitech",
        slug: "logitech",
        image_url: "ftp://invalid.example.com/logo.png",
        sort_order: "0",
        is_active: true,
      }).success,
    ).toBe(false);
  });

  it("validates text/number attributes and enforces select options", () => {
    expect(
      attributeFormSchema.safeParse({
        category_id: "3",
        key: "refresh_rate",
        label: "Refresh Rate",
        type: "number",
        unit: "Hz",
        options: "",
        is_filterable: true,
        sort_order: "2",
      }).success,
    ).toBe(true);

    expect(
      attributeFormSchema.safeParse({
        category_id: "3",
        key: "panel_type",
        label: "Panel Type",
        type: "select",
        unit: "",
        options: "IPS, VA, OLED",
        is_filterable: true,
        sort_order: "1",
      }).success,
    ).toBe(true);

    expect(
      attributeFormSchema.safeParse({
        category_id: "3",
        key: "panel_type",
        label: "Panel Type",
        type: "select",
        unit: "",
        options: "   ",
        is_filterable: true,
        sort_order: "1",
      }).success,
    ).toBe(false);

    expect(
      attributeFormSchema.safeParse({
        category_id: "3",
        key: "panel_type",
        label: "Panel Type",
        type: "select",
        unit: "",
        options: "IPS, IPS",
        is_filterable: false,
        sort_order: "1",
      }).success,
    ).toBe(false);
  });

  it("parses comma-separated attribute options cleanly", () => {
    expect(parseAttributeOptions(" IPS , VA, , OLED ")).toEqual([
      "IPS",
      "VA",
      "OLED",
    ]);
  });
});
