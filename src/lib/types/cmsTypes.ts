import type { components } from "@/lib/api/schema";

export type Banner = components["schemas"]["BannerResponse"];
export type BannerListResponse = components["schemas"]["BannerListResponse"];
export type BannerCreatePayload = components["schemas"]["BannerCreateRequest"];
export type BannerUpdatePayload = components["schemas"]["BannerUpdateRequest"];

export type CmsPage = components["schemas"]["PageResponse"];
export type CmsPageListResponse = components["schemas"]["PageListResponse"];
export type CmsPageUpdatePayload = components["schemas"]["PageUpdateRequest"];

export type Faq = components["schemas"]["FaqResponse"];
export type FaqListResponse = components["schemas"]["FaqListResponse"];
export type FaqCreatePayload = components["schemas"]["FaqCreateRequest"];
export type FaqUpdatePayload = components["schemas"]["FaqUpdateRequest"];

export type AdminReview = components["schemas"]["AdminReviewResponse"];
export type AdminReviewListResponse = components["schemas"]["AdminReviewListResponse"];
export type ReviewCreatePayload = components["schemas"]["ReviewCreateRequest"];
export type ReviewUpdatePayload = components["schemas"]["ReviewUpdateRequest"];

export type PublicReviewItem = components["schemas"]["PublicReviewItem"];
export type PublicReviewCategorySummary =
  components["schemas"]["PublicReviewCategorySummary"];
export type PublicReviewListResponse =
  components["schemas"]["PublicReviewListResponse"];

export type ContactMessageCreatePayload =
  components["schemas"]["ContactMessageCreateRequest"];
export type ContactMessageCreateResponse =
  components["schemas"]["ContactMessageCreateResponse"];

export type CmsDeleteResponse = components["schemas"]["MessageResponse"];

export interface AdminBannerListParams {
  page?: number;
  page_size?: number;
  placement?: "hero" | "promo" | "all";
  is_active?: boolean | "all";
}

export interface AdminPageListParams {
  page?: number;
  page_size?: number;
  is_active?: boolean | "all";
}

export interface AdminFaqListParams {
  page?: number;
  page_size?: number;
  category?: string;
  is_active?: boolean | "all";
}

export interface AdminReviewListParams {
  page?: number;
  page_size?: number;
  product_id?: number;
  is_active?: boolean | "all";
}

export interface PublicReviewListParams {
  page?: number;
  page_size?: number;
  category_id?: number;
  product_id?: number;
}

export interface UpdateBannerVariables {
  bannerId: number;
  payload: BannerUpdatePayload;
}

export interface UpdatePageVariables {
  slug: string;
  payload: CmsPageUpdatePayload;
}

export interface UpdateFaqVariables {
  faqId: number;
  payload: FaqUpdatePayload;
}

export interface UpdateReviewVariables {
  reviewId: number;
  payload: ReviewUpdatePayload;
}
