import { cache } from "react";

import { getInternalApiUrl } from "@/lib/api/env";
import type {
  Banner,
  CmsPage,
  Faq,
  PublicReviewListParams,
  PublicReviewListResponse,
} from "@/lib/types/cmsTypes";

const CMS_REVALIDATE_SECONDS = 300;
const CMS_TAGS = {
  banners: "cms-banners",
  pages: "cms-pages",
  faqs: "cms-faqs",
  reviews: "cms-reviews",
} as const;

type QueryValue = string | number | boolean | null | undefined;

function buildQuery(query?: Record<string, QueryValue>): string {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value === undefined || value === null || value === "") {
      continue;
    }
    searchParams.set(key, String(value));
  }
  return searchParams.toString();
}

async function cmsFetch<T>(
  path: string,
  query?: Record<string, QueryValue>,
  tag: string = CMS_TAGS.pages,
): Promise<T | null> {
  try {
    const queryString = buildQuery(query);
    const url = new URL(`${getInternalApiUrl()}/api/v1${path}`);
    if (queryString) url.search = queryString;

    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      next: {
        revalidate: CMS_REVALIDATE_SECONDS,
        tags: [tag],
      },
    });

    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export const getPublicPage = cache(
  async (slug: string): Promise<CmsPage | null> =>
    cmsFetch<CmsPage>(
      `/pages/${encodeURIComponent(slug)}`,
      undefined,
      CMS_TAGS.pages,
    ),
);

export const getPublicFaqs = cache(
  async (category?: string): Promise<Faq[]> => {
    const result = await cmsFetch<Faq[]>(
      "/faqs",
      category ? { category } : undefined,
      CMS_TAGS.faqs,
    );
    return result ?? [];
  },
);

export const getPublicBanners = cache(
  async (placement?: "hero" | "promo"): Promise<Banner[]> => {
    const result = await cmsFetch<Banner[]>(
      "/banners",
      placement ? { placement } : undefined,
      CMS_TAGS.banners,
    );
    return result ?? [];
  },
);

const EMPTY_PUBLIC_REVIEWS: PublicReviewListResponse = {
  items: [],
  total: 0,
  page: 1,
  page_size: 20,
  average_rating: 0,
  total_reviews: 0,
  categories: [],
};

export async function getPublicReviews(
  params: PublicReviewListParams = {},
): Promise<PublicReviewListResponse> {
  const result = await cmsFetch<PublicReviewListResponse>(
    "/reviews",
    {
      page: params.page,
      page_size: params.page_size,
      category_id: params.category_id,
      product_id: params.product_id,
    },
    CMS_TAGS.reviews,
  );
  return result ?? EMPTY_PUBLIC_REVIEWS;
}
