import { describe, expect, it } from "vitest";

import { getTableRange } from "@/Components/ui/admin-table-pagination";
import { getPaginationRange } from "@/Components/ui/pagination";

describe("getTableRange", () => {
  it("returns zeroes when total is 0", () => {
    expect(getTableRange(0, 1, 20)).toEqual({
      start: 0,
      end: 0,
      total: 0,
      totalPages: 1,
      safePage: 1,
    });
  });

  it("computes first, middle, and partial last pages accurately", () => {
    expect(getTableRange(45, 1, 20)).toEqual({
      start: 1,
      end: 20,
      total: 45,
      totalPages: 3,
      safePage: 1,
    });

    expect(getTableRange(45, 2, 20)).toEqual({
      start: 21,
      end: 40,
      total: 45,
      totalPages: 3,
      safePage: 2,
    });

    expect(getTableRange(45, 3, 20)).toEqual({
      start: 41,
      end: 45,
      total: 45,
      totalPages: 3,
      safePage: 3,
    });
  });

  it("clamps out-of-range page numbers safely", () => {
    expect(getTableRange(15, 5, 10)).toEqual({
      start: 11,
      end: 15,
      total: 15,
      totalPages: 2,
      safePage: 2,
    });

    expect(getTableRange(15, 0, 10)).toEqual({
      start: 1,
      end: 10,
      total: 15,
      totalPages: 2,
      safePage: 1,
    });
  });
});

describe("getPaginationRange", () => {
  it("returns all pages without ellipsis when totalPages <= 7", () => {
    expect(getPaginationRange(1, 1)).toEqual([1]);
    expect(getPaginationRange(3, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(getPaginationRange(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("inserts trailing ellipsis near the start of long ranges", () => {
    expect(getPaginationRange(1, 12)).toEqual([1, 2, 3, "ellipsis", 12]);
    expect(getPaginationRange(2, 12)).toEqual([1, 2, 3, "ellipsis", 12]);
    expect(getPaginationRange(3, 12)).toEqual([1, 2, 3, 4, "ellipsis", 12]);
  });

  it("inserts both ellipses in the middle of long ranges", () => {
    expect(getPaginationRange(6, 12)).toEqual([
      1,
      "ellipsis",
      5,
      6,
      7,
      "ellipsis",
      12,
    ]);
  });

  it("inserts leading ellipsis near the end of long ranges", () => {
    expect(getPaginationRange(10, 12)).toEqual([
      1,
      "ellipsis",
      9,
      10,
      11,
      12,
    ]);
    expect(getPaginationRange(11, 12)).toEqual([1, "ellipsis", 10, 11, 12]);
    expect(getPaginationRange(12, 12)).toEqual([1, "ellipsis", 10, 11, 12]);
  });
});
