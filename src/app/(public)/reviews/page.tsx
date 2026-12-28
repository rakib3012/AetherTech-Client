import type { Metadata } from "next";

import { ReviewsPageComponent } from "@/Components/CmsComponents/ReviewsPageComponent";
import { getPublicReviews } from "@/lib/api/server/cms";

export const metadata: Metadata = {
  title: "Customer Reviews",
  description: "Read verified customer reviews for tech and electronics at AetherTech.",
  alternates: { canonical: "/reviews" },
  openGraph: {
    title: "Customer Reviews",
    description: "Read verified customer reviews for tech and electronics at AetherTech.",
    url: "/reviews",
  },
};

export default async function ReviewsPage() {
  const initialData = await getPublicReviews({ page: 1, page_size: 20 });
  return <ReviewsPageComponent initialData={initialData} />;
}
