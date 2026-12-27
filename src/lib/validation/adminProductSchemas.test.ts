import { describe, expect, it } from "vitest";

import {
  adminProductFormSchema,
  adminVariantCreateFormSchema,
  adminVariantEditFormSchema,
  parseOptionPairs,
  parseOptionString,
} from "@/lib/validation/adminProductSchemas";

const validProductInput = {
  name: "Samsung 990 Pro 1TB NVMe SSD",
  slug: "samsung-990-pro-1tb",
  category_id: "3",
  brand_id: "2",
  product_type: "single" as const,
  price: "14500.00",
  offer_price: "13900.00",
  warranty_type: "Official",
  warranty_months: "60",
  delivery_charge: "80",
  always_charge_delivery: false,
  free_delivery: false,
  always_reserve: false,
  best_selling_pin: true,
  short_description: "PCIe 4.0 NVMe M.2 SSD",
  description: "High-speed internal NVMe SSD for workstations and gaming PCs.",
  seo_title: "Samsung 990 Pro 1TB Price in BD",
  seo_description: "Buy official Samsung 990 Pro 1TB NVMe SSD with COD.",
  is_active: true,
  initial_sku: "SAM-990P-1TB",
  initial_stock: "10",
  initial_track_stock: true,
  initial_low_stock_alert: "3",
  initial_unit_cost: "11000.00",
};

describe("adminProductSchemas", () => {
  it("accepts a valid product payload", () => {
    const result = adminProductFormSchema.safeParse(validProductInput);
    expect(result.success).toBe(true);
  });

  it("rejects offer_price greater than or equal to price", () => {
    const equalResult = adminProductFormSchema.safeParse({
      ...validProductInput,
      offer_price: "14500.00",
    });
    expect(equalResult.success).toBe(false);

    const higherResult = adminProductFormSchema.safeParse({
      ...validProductInput,
      offer_price: "15000.00",
    });
    expect(higherResult.success).toBe(false);
  });

  it("rejects enabling both always_charge_delivery and free_delivery", () => {
    const result = adminProductFormSchema.safeParse({
      ...validProductInput,
      always_charge_delivery: true,
      free_delivery: true,
    });
    expect(result.success).toBe(false);
  });

  it("rejects missing category selection or invalid price format", () => {
    expect(
      adminProductFormSchema.safeParse({
        ...validProductInput,
        category_id: "",
      }).success,
    ).toBe(false);

    expect(
      adminProductFormSchema.safeParse({
        ...validProductInput,
        price: "-10",
      }).success,
    ).toBe(false);
  });

  it("validates variant create and edit forms", () => {
    expect(
      adminVariantCreateFormSchema.safeParse({
        sku: "KEY-PRO-BLK",
        price: "4200.00",
        stock: "15",
        track_stock: true,
        low_stock_alert: "3",
        unit_cost: "3100.00",
        is_active: true,
      }).success,
    ).toBe(true);

    expect(
      adminVariantCreateFormSchema.safeParse({
        sku: "",
        price: "4200",
        stock: "5",
        track_stock: true,
        low_stock_alert: "3",
        unit_cost: "",
        is_active: true,
      }).success,
    ).toBe(false);

    expect(
      adminVariantEditFormSchema.safeParse({
        sku: "KEY-PRO-WHT",
        price: "4300.50",
        track_stock: true,
        low_stock_alert: "5",
        unit_cost: "",
        is_active: false,
      }).success,
    ).toBe(true);
  });

  it("parses option key/value pairs and rejects partial rows", () => {
    expect(
      parseOptionPairs([
        { key: " Color ", value: " Black " },
        { key: "", value: "" },
        { key: "Switch", value: "Red" },
      ]),
    ).toEqual({
      ok: true,
      options: { Color: "Black", Switch: "Red" },
    });

    const invalid = parseOptionPairs([{ key: "Color", value: "   " }]);
    expect(invalid.ok).toBe(false);
  });

  it("parses comma-separated option strings and rejects malformed entries", () => {
    expect(parseOptionString("")).toEqual({ ok: true, options: {} });
    expect(parseOptionString(" ram=12GB, color = Black ")).toEqual({
      ok: true,
      options: { ram: "12GB", color: "Black" },
    });
    expect(parseOptionString("ram=12GB,")).toEqual({
      ok: true,
      options: { ram: "12GB" },
    });

    expect(parseOptionString("ram")).toMatchObject({ ok: false });
    expect(parseOptionString("=12GB")).toMatchObject({ ok: false });
    expect(parseOptionString("ram=")).toMatchObject({ ok: false });
  });
});
