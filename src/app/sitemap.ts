import type { MetadataRoute } from "next";

import {
  getPublicBrands,
  getPublicCategories,
  getPublicCollections,
  getPublicProducts,
} from "@/lib/api/server/storefront";
import { getSiteUrl } from "@/lib/api/env";
import type { PublicCategoryNode } from "@/lib/types/storefrontTypes";

export const revalidate = 3600;

const PRODUCT_PAGE_SIZE = 100;
const PRODUCT_PAGE_CONCURRENCY = 10;

function flattenCategorySlugs(categories: PublicCategoryNode[]): string[] {
  return categories.flatMap((category) => [
    category.slug,
    ...flattenCategorySlugs(category.children ?? []),
  ]);
}

async function getAllPublicProducts() {
  const firstPage = await getPublicProducts({
    page: 1,
    page_size: PRODUCT_PAGE_SIZE,
  });
  const pageCount = Math.ceil(firstPage.total / firstPage.page_size);
  const products = [...firstPage.items];

  for (
    let firstPageNumber = 2;
    firstPageNumber <= pageCount;
    firstPageNumber += PRODUCT_PAGE_CONCURRENCY
  ) {
    const pageNumbers = Array.from(
      {
        length: Math.min(
          PRODUCT_PAGE_CONCURRENCY,
          pageCount - firstPageNumber + 1,
        ),
      },
      (_, index) => firstPageNumber + index,
    );
    const pages = await Promise.all(
      pageNumbers.map((page) =>
        getPublicProducts({
          page,
          page_size: firstPage.page_size,
        }),
      ),
    );
    products.push(...pages.flatMap((page) => page.items));
  }

  return products;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, firstBrandPage, collections, products] = await Promise.all([
    getPublicCategories(),
    getPublicBrands({ page: 1, page_size: 100 }),
    getPublicCollections(),
    getAllPublicProducts(),
  ]);
  const brandPageCount = Math.ceil(firstBrandPage.total / firstBrandPage.page_size);
  const remainingBrandPages = await Promise.all(
    Array.from({ length: Math.max(0, brandPageCount - 1) }, (_, index) =>
      getPublicBrands({ page: index + 2, page_size: firstBrandPage.page_size }),
    ),
  );
  const brands = [
    ...firstBrandPage.items,
    ...remainingBrandPages.flatMap((page) => page.items),
  ];
  const siteUrl = getSiteUrl();
  const paths = [
    "/",
    "/shop",
    "/offers",
    ...flattenCategorySlugs(categories ?? []).map(
      (slug) => `/categories/${encodeURIComponent(slug)}`,
    ),
    ...brands.map((brand) => `/brands/${encodeURIComponent(brand.slug)}`),
    ...collections.map((collection) => `/collections/${encodeURIComponent(collection.slug)}`),
    ...products.map((product) => `/products/${encodeURIComponent(product.slug)}`),
  ];

  return paths.map((path) => ({ url: new URL(path, siteUrl).toString() }));
}
