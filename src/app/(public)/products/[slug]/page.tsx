import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductDetailComponent } from "@/Components/ProductDetailComponents/ProductDetailComponent";
import {
  getPublicCategories,
  getPublicProductDetail,
} from "@/lib/api/server/storefront";
import { getSiteUrl } from "@/lib/api/env";
import type { PublicCategoryNode } from "@/lib/types/storefrontTypes";

type Props = {
  params: Promise<{ slug: string }>;
};

export const revalidate = 300;

function resolveProductTitle(
  seoTitle: string | null | undefined,
  productName: string,
  slug: string,
): string {
  const trimmedSeoTitle = seoTitle?.trim();
  if (
    trimmedSeoTitle &&
    trimmedSeoTitle.toLowerCase() !== slug.trim().toLowerCase()
  ) {
    return trimmedSeoTitle;
  }
  return productName;
}

function findCategorySlugByName(
  categories: PublicCategoryNode[],
  categoryName: string,
): string | null {
  const target = categoryName.trim().toLowerCase();
  for (const category of categories) {
    if (category.name.trim().toLowerCase() === target) {
      return category.slug;
    }
    if (category.children?.length) {
      const childMatch = findCategorySlugByName(category.children, categoryName);
      if (childMatch) return childMatch;
    }
  }
  return null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublicProductDetail(slug);
  if (!product) {
    return {
      title: "Page not found",
      robots: { index: false, follow: false },
    };
  }

  const title = resolveProductTitle(product.seo?.title, product.name, slug);
  const description =
    product.seo?.description ||
    product.short_description ||
    `Shop ${product.name} at AetherTech in Bangladesh.`;
  const canonical = product.seo?.canonical_url || `/products/${encodeURIComponent(slug)}`;
  const image = product.seo?.og_image_url || product.images?.[0]?.url;
  const canonicalUrl = new URL(canonical, getSiteUrl()).toString();

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: "website",
      ...(image ? { images: [{ url: image, alt: product.name }] } : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const [product, categories] = await Promise.all([
    getPublicProductDetail(slug),
    getPublicCategories(),
  ]);
  if (!product) notFound();

  const categorySlug = categories
    ? findCategorySlugByName(categories, product.category_name)
    : null;

  return <ProductDetailComponent product={product} categorySlug={categorySlug} />;
}
