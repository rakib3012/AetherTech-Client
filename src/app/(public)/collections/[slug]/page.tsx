import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { ProductListingComponent, parseProductListParams } from "@/Components/StorefrontComponents/ProductListingComponent";
import {
  getPublicAttributes,
  getPublicBrands,
  getPublicCategories,
  getPublicCollection,
  getPublicCollectionProducts,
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
  const collection = await getPublicCollection(slug);
  if (!collection) {
    return { title: en.common.notFoundTitle, robots: { index: false } };
  }
  return storefrontMetadata({
    title: collection.seo?.title || en.catalog.collectionTitle(collection.name),
    description:
      collection.seo?.description ||
      collection.description ||
      en.seo.collectionDescription(collection.name),
    path: `/collections/${encodeURIComponent(slug)}`,
  });
}

export default async function CollectionPage({ params: routeParams, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([routeParams, searchParams]);
  const collection = await getPublicCollection(slug);
  if (!collection) notFound();

  const params = parseProductListParams(query);
  const [data, categoryData, brandResult, attributes] = await Promise.all([
    getPublicCollectionProducts(slug, params),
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
      title={en.catalog.collectionTitle(collection.name)}
      description={collection.description || en.seo.collectionDescription(collection.name)}
      basePath={`/collections/${encodeURIComponent(slug)}`}
      data={data}
      params={params}
      searchParams={query}
      categories={categoryData ?? []}
      brands={brandResult.items}
      attributes={attributes}
      breadcrumbs={[
        { label: en.catalog.shopBreadcrumb, href: "/shop" },
        { label: collection.name },
      ]}
      bannerUrl={collection.banner_url}
    />
  );
}
