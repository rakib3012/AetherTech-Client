import { describe, expect, it } from "vitest";

import {
  BD_DISTRICTS,
  findDistrict,
  getDeliveryZoneForDistrict,
  getThanasForDistrict,
} from "@/lib/data/bdLocations";

describe("Bangladesh district data", () => {
  it("covers all 64 districts with unique names", () => {
    expect(BD_DISTRICTS).toHaveLength(64);
    expect(new Set(BD_DISTRICTS.map((district) => district.name)).size).toBe(64);
  });

  it("matches district names case-insensitively and trims input", () => {
    expect(findDistrict("  dhaka ")?.name).toBe("Dhaka");
    expect(findDistrict("Chattogram")?.division).toBe("Chattogram");
    expect(findDistrict("Atlantis")).toBeNull();
    expect(findDistrict("")).toBeNull();
  });

  it("maps only Dhaka district to the dhaka delivery zone", () => {
    expect(getDeliveryZoneForDistrict("Dhaka")).toBe("dhaka");
    expect(getDeliveryZoneForDistrict("dhaka")).toBe("dhaka");
    expect(getDeliveryZoneForDistrict("Gazipur")).toBe("outside_dhaka");
    expect(getDeliveryZoneForDistrict("Chattogram")).toBe("outside_dhaka");
    expect(getDeliveryZoneForDistrict("unknown")).toBe("outside_dhaka");
  });

  it("returns thana suggestions for a known district only", () => {
    expect(getThanasForDistrict("Dhaka")).toContain("Mirpur");
    expect(getThanasForDistrict("Sylhet")).toContain("Sylhet Sadar");
    expect(getThanasForDistrict("unknown")).toEqual([]);
  });
});
