import type { Metadata } from "next";

import { ReviewsPageComponent } from "@/Components/CmsComponents/ReviewsPageComponent";
import { getPublicReviews } from "@/lib/api/server/cms";
import { en } from "@/lib/i18n/en";

export const metadata: Metadata = {
  title: en.reviews.metaTitle,
  description: en.reviews.metaDescription,
  alternates: { canonical: "/reviews" },
  openGraph: {
    title: en.reviews.metaTitle,
    description: en.reviews.metaDescription,
    url: "/reviews",
  },
};

export default async function ReviewsPage() {
  const initialData = await getPublicReviews({ page: 1, page_size: 20 });
  return <ReviewsPageComponent initialData={initialData} />;
}
