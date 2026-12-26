import type {
  AdminBannerListParams,
  AdminFaqListParams,
  AdminPageListParams,
  AdminReviewListParams,
  PublicReviewListParams,
} from "@/lib/types/cmsTypes";

export const cmsKeys = {
  all: ["cms"] as const,
  banners: () => [...cmsKeys.all, "banners"] as const,
  bannerList: (params: AdminBannerListParams) =>
    [...cmsKeys.banners(), "list", params] as const,
  createBanner: () => [...cmsKeys.banners(), "create"] as const,
  updateBanner: () => [...cmsKeys.banners(), "update"] as const,
  deleteBanner: () => [...cmsKeys.banners(), "delete"] as const,
  pages: () => [...cmsKeys.all, "pages"] as const,
  pageList: (params: AdminPageListParams) =>
    [...cmsKeys.pages(), "list", params] as const,
  updatePage: () => [...cmsKeys.pages(), "update"] as const,
  faqs: () => [...cmsKeys.all, "faqs"] as const,
  faqList: (params: AdminFaqListParams) =>
    [...cmsKeys.faqs(), "list", params] as const,
  createFaq: () => [...cmsKeys.faqs(), "create"] as const,
  updateFaq: () => [...cmsKeys.faqs(), "update"] as const,
  deleteFaq: () => [...cmsKeys.faqs(), "delete"] as const,
  reviews: () => [...cmsKeys.all, "reviews"] as const,
  adminReviewList: (params: AdminReviewListParams) =>
    [...cmsKeys.reviews(), "admin-list", params] as const,
  createReview: () => [...cmsKeys.reviews(), "create"] as const,
  updateReview: () => [...cmsKeys.reviews(), "update"] as const,
  deleteReview: () => [...cmsKeys.reviews(), "delete"] as const,
  publicReviews: () => [...cmsKeys.all, "public-reviews"] as const,
  publicReviewList: (params: PublicReviewListParams) =>
    [...cmsKeys.publicReviews(), "list", params] as const,
  submitContact: () => [...cmsKeys.all, "contact-submit"] as const,
};
