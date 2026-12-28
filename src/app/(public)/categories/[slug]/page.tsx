import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { ProductListingComponent, parseProductListParams } from "@/Components/StorefrontComponents/ProductListingComponent";
import {
  getPublicAttributes,
  getPublicBrands,
  getPublicCategories,
  getPublicCategory,
  getPublicProducts,
} from "@/lib/api/server/storefront";
import { storefrontMetadata } from "@/lib/seo/storefrontMetadata";
import type { StorefrontSearchParams } from "@/lib/types/storefrontTypes";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<StorefrontSearchParams>;
};

export const revalidate = 300;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = await getPublicCategory(slug);
  if (!category) {
    return { title: "Page not found", robots: { index: false } };
  }
  return storefrontMetadata({
    title: `${category.name} products`,
    description: `Browse ${category.name} products at AetherTech.`,
    path: `/categories/${encodeURIComponent(slug)}`,
  });
}

export default async function CategoryPage({ params: routeParams, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([routeParams, searchParams]);
  const category = await getPublicCategory(slug);
  if (!category) notFound();

  const params = parseProductListParams(query, { category_id: category.id });
  const [data, categoryData, brandResult, attributes] = await Promise.all([
    getPublicProducts(params),
    getPublicCategories(),
    getPublicBrands({ page: 1, page_size: 100 }),
    getPublicAttributes({
      page: 1,
      page_size: 100,
      category_id: category.id,
      is_filterable: true,
    }),
  ]);

  return (
    <ProductListingComponent
      title={`${category.name} products`}
      description={`Browse ${category.name} products at AetherTech.`}
      basePath={`/categories/${encodeURIComponent(slug)}`}
      data={data}
      params={params}
      searchParams={query}
      categories={categoryData ?? []}
      brands={brandResult.items}
      attributes={attributes}
      breadcrumbs={[
        { label: "Shop", href: "/shop" },
        { label: category.name },
      ]}
      lockedCategoryId={category.id}
    />
  );
}
