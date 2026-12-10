import { describe, expect, it } from "vitest";

import {
  buildPaginationHref,
  parseProductListParams,
} from "@/Components/StorefrontComponents/ProductListingComponent";
import { serializeSpecFilterValue } from "@/Components/StorefrontComponents/specFilter";

describe("storefront product listing URL state", () => {
  it("maps repeated search filters and sort values to the generated API parameters", () => {
    expect(
      parseProductListParams({
        q: "wireless headphones",
        page: "3",
        category_id: "12",
        price_min: "500",
        price_max: "4500",
        spec: ["color:Black", "storage:128 GB"],
        in_stock: "true",
        offer: "false",
        sort: "price_desc",
      }),
    ).toEqual({
      page: 3,
      page_size: 20,
      search: "wireless headphones",
      category_id: 12,
      brand_id: undefined,
      price_min: "500",
      price_max: "4500",
      spec: ["color:Black", "storage:128 GB"],
      in_stock: true,
      offer: false,
      sort: "price_desc",
    });
  });

  it("keeps all filters and repeated specs when changing pagination", () => {
    const url = new URL(
      buildPaginationHref(
        "/shop",
        {
          search: "keyboard",
          page: "2",
          spec: ["layout:ANSI", "switch:Red"],
          in_stock: "true",
        },
        3,
      ),
      "https://store.example",
    );

    expect(url.pathname).toBe("/shop");
    expect(url.searchParams.get("page")).toBe("3");
    expect(url.searchParams.get("search")).toBe("keyboard");
    expect(url.searchParams.getAll("spec")).toEqual(["layout:ANSI", "switch:Red"]);
    expect(url.searchParams.get("in_stock")).toBe("true");
  });

  it("maps keyed text and numeric spec controls to backend key:value filters", () => {
    expect(
      parseProductListParams({
        "spec[ram_gb]": "16",
        "spec[cpu]": "Intel Core Ultra 7",
        "spec[empty]": "",
      }).spec,
    ).toEqual(["ram_gb:16", "cpu:Intel Core Ultra 7"]);
  });

  it("serializes clean text and numeric spec values as key:value form values", () => {
    expect(serializeSpecFilterValue("ram_gb", "16")).toBe("ram_gb:16");
    expect(serializeSpecFilterValue("cpu", " Intel Core Ultra 7 ")).toBe(
      "cpu:Intel Core Ultra 7",
    );
    expect(serializeSpecFilterValue("ram_gb", "")).toBe("");
  });

  it("falls back safely for malformed pages and sort values while honoring route filters", () => {
    expect(
      parseProductListParams(
        { page: "-2", sort: "unexpected", category_id: "8" },
        { category_id: 21, offer: true },
      ),
    ).toMatchObject({
      page: 1,
      category_id: 21,
      offer: true,
      sort: "newest",
    });
  });
});
