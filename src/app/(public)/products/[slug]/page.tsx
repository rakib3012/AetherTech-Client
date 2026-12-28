import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductDetailComponent } from "@/Components/ProductDetailComponents/ProductDetailComponent";
import { getPublicProductDetail } from "@/lib/api/server/storefront";
import { getSiteUrl } from "@/lib/api/env";

type Props = {
  params: Promise<{ slug: string }>;
};

export const revalidate = 300;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublicProductDetail(slug);
  if (!product) {
    return {
      title: "Page not found",
      robots: { index: false, follow: false },
    };
  }

  const title = product.seo?.title || product.name;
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
  const product = await getPublicProductDetail(slug);
  if (!product) notFound();

  return <ProductDetailComponent product={product} />;
}
