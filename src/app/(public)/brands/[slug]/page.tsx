import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { ProductListingComponent, parseProductListParams } from "@/Components/StorefrontComponents/ProductListingComponent";
import {
  getPublicAttributes,
  getPublicBrands,
  getPublicCategories,
  getPublicBrand,
  getPublicProducts,
} from "@/lib/api/server/storefront";
import { en } from "@/lib/i18n/en";
import { storefrontMetadata } from "@/lib/seo/storefrontMetadata";
import type { StorefrontSearchParams } from "@/lib/types/storefrontTypes";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<StorefrontSearchParams>;
};

export const revalidate = 300;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const brand = await getPublicBrand(slug);
  if (!brand) {
    return { title: en.common.notFoundTitle, robots: { index: false } };
  }
  return storefrontMetadata({
    title: en.catalog.brandTitle(brand.name),
    description: en.seo.brandDescription(brand.name),
    path: `/brands/${encodeURIComponent(slug)}`,
  });
}

export default async function BrandPage({ params: routeParams, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([routeParams, searchParams]);
  const brand = await getPublicBrand(slug);
  if (!brand) notFound();

  const params = parseProductListParams(query, { brand_id: brand.id });
  const [data, categoryData, brandResult, attributes] = await Promise.all([
    getPublicProducts(params),
    getPublicCategories(),
    getPublicBrands({ page: 1, page_size: 100 }),
    params.category_id
      ? getPublicAttributes({
          page: 1,
          page_size: 100,
          category_id: params.category_id,
          is_filterable: true,
        })
      : Promise.resolve([]),
  ]);

  return (
    <ProductListingComponent
      title={en.catalog.brandTitle(brand.name)}
      description={en.seo.brandDescription(brand.name)}
      basePath={`/brands/${encodeURIComponent(slug)}`}
      data={data}
      params={params}
      searchParams={query}
      categories={categoryData ?? []}
      brands={brandResult.items}
      attributes={attributes}
      breadcrumbs={[
        { label: en.catalog.shopBreadcrumb, href: "/shop" },
        { label: brand.name },
      ]}
      lockedBrandId={brand.id}
    />
  );
}
