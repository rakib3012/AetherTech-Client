import { beforeEach, describe, expect, it, vi } from "vitest";

import sitemap from "@/app/sitemap";
import {
  getPublicBrands,
  getPublicCategories,
  getPublicCollections,
  getPublicProducts,
} from "@/lib/api/server/storefront";
import type {
  ProductListResponse,
  PublicBrandList,
  ProductCard,
} from "@/lib/types/storefrontTypes";

vi.mock("@/lib/api/server/storefront", () => ({
  getPublicBrands: vi.fn(),
  getPublicCategories: vi.fn(),
  getPublicCollections: vi.fn(),
  getPublicProducts: vi.fn(),
}));

function productPage(
  slugs: string[],
  page: number,
  total: number,
): ProductListResponse {
  return {
    items: slugs.map((slug) => ({ slug }) as ProductCard),
    page,
    page_size: 100,
    total,
  };
}

describe("sitemap", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://shop.example/";
    vi.mocked(getPublicCategories).mockResolvedValue([]);
    vi.mocked(getPublicBrands).mockResolvedValue({
      items: [],
      total: 0,
      page: 1,
      page_size: 100,
    } as PublicBrandList);
    vi.mocked(getPublicCollections).mockResolvedValue([]);
    vi.mocked(getPublicProducts).mockReset();
  });

  it("includes product slugs from every page of the public active-product list", async () => {
    vi.mocked(getPublicProducts).mockImplementation(async ({ page = 1 } = {}) =>
      page === 1
        ? productPage(["first-product"], 1, 101)
        : productPage(["second product"], page, 101),
    );

    const entries = await sitemap();

    expect(getPublicProducts).toHaveBeenNthCalledWith(1, {
      page: 1,
      page_size: 100,
    });
    expect(getPublicProducts).toHaveBeenNthCalledWith(2, {
      page: 2,
      page_size: 100,
    });
    expect(entries.map(({ url }) => url)).toEqual([
      "https://shop.example/",
      "https://shop.example/shop",
      "https://shop.example/offers",
      "https://shop.example/products/first-product",
      "https://shop.example/products/second%20product",
    ]);
  });
});
