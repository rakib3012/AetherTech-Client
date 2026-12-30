import { describe, expect, it } from "vitest";

import {
  computeDiscrepancyPreview,
  reconcileConsignmentSchema,
} from "@/lib/validation/courierSchemas";

describe("reconcileConsignmentSchema", () => {
  it("accepts non-negative decimal amounts and optional notes", () => {
    expect(
      reconcileConsignmentSchema.safeParse({
        collected_amount: "0",
      }).success,
    ).toBe(true);

    expect(
      reconcileConsignmentSchema.safeParse({
        collected_amount: "1500.5",
        note: "Collected in full by rider",
      }).success,
    ).toBe(true);

    expect(
      reconcileConsignmentSchema.safeParse({
        collected_amount: "2499.00",
        note: "",
      }).success,
    ).toBe(true);
  });

  it("rejects negative, empty, non-numeric, or over-precision amounts", () => {
    expect(
      reconcileConsignmentSchema.safeParse({
        collected_amount: "",
      }).success,
    ).toBe(false);

    expect(
      reconcileConsignmentSchema.safeParse({
        collected_amount: "-100",
      }).success,
    ).toBe(false);

    expect(
      reconcileConsignmentSchema.safeParse({
        collected_amount: "100.123",
      }).success,
    ).toBe(false);

    expect(
      reconcileConsignmentSchema.safeParse({
        collected_amount: "abc",
      }).success,
    ).toBe(false);
  });

  it("rejects notes longer than 1000 characters", () => {
    expect(
      reconcileConsignmentSchema.safeParse({
        collected_amount: "1000.00",
        note: "a".repeat(1000),
      }).success,
    ).toBe(true);

    expect(
      reconcileConsignmentSchema.safeParse({
        collected_amount: "1000.00",
        note: "a".repeat(1001),
      }).success,
    ).toBe(false);
  });
});

describe("computeDiscrepancyPreview", () => {
  it("computes exact, short, and over-collected discrepancies without float drift", () => {
    expect(computeDiscrepancyPreview("1250.00", "1250")).toEqual({
      paisa: 0,
      decimal: "0.00",
    });

    expect(computeDiscrepancyPreview("1250.00", "1050.50")).toEqual({
      paisa: -19950,
      decimal: "-199.50",
    });

    expect(computeDiscrepancyPreview("999.90", "1000.15")).toEqual({
      paisa: 25,
      decimal: "0.25",
    });
  });

  it("returns null for invalid decimal inputs", () => {
    expect(computeDiscrepancyPreview("1250.00", "")).toBeNull();
    expect(computeDiscrepancyPreview("1250.00", "-50")).toBeNull();
    expect(computeDiscrepancyPreview("1250.00", "12.345")).toBeNull();
  });
});
