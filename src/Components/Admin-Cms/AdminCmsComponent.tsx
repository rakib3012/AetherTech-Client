"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/Components/ui/card";
import { Input } from "@/Components/ui/input";
import { Label } from "@/Components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/Components/ui/select";
import { Skeleton } from "@/Components/ui/skeleton";
import { ApiError } from "@/lib/api/client";
import { useCreateBanner } from "@/lib/hooks/api/cms/createBanner";
import { useCreateFaq } from "@/lib/hooks/api/cms/createFaq";
import { useCreateReview } from "@/lib/hooks/api/cms/createReview";
import { useDeleteBanner } from "@/lib/hooks/api/cms/deleteBanner";
import { useDeleteFaq } from "@/lib/hooks/api/cms/deleteFaq";
import { useDeleteReview } from "@/lib/hooks/api/cms/deleteReview";
import { useGetAdminBanners } from "@/lib/hooks/api/cms/getAdminBanners";
import { useGetAdminFaqs } from "@/lib/hooks/api/cms/getAdminFaqs";
import { useGetAdminPages } from "@/lib/hooks/api/cms/getAdminPages";
import { useGetAdminReviews } from "@/lib/hooks/api/cms/getAdminReviews";
import { useUpdateBanner } from "@/lib/hooks/api/cms/updateBanner";
import { useUpdateFaq } from "@/lib/hooks/api/cms/updateFaq";
import { useUpdatePage } from "@/lib/hooks/api/cms/updatePage";
import { useUpdateReview } from "@/lib/hooks/api/cms/updateReview";
import type { AdminReview, Banner, CmsPage, Faq } from "@/lib/types/cmsTypes";
import {
  adminReviewFormSchema,
  bannerFormSchema,
  cmsPageFormSchema,
  faqFormSchema,
  type AdminReviewFormValues,
  type BannerFormValues,
  type CmsPageFormValues,
  type FaqFormValues,
} from "@/lib/validation/cmsCouponSchemas";

type CmsTab = "banners" | "pages" | "faqs" | "reviews";

const KNOWN_PAGE_SLUGS = [
  "about",
  "contact",
  "faq",
  "return-policy",
  "warranty-policy",
  "terms",
  "privacy",
] as const;

function toastApiError(error: unknown, fallback: string) {
  toast.error(error instanceof ApiError && error.detail ? error.detail : fallback);
}

export function AdminCmsComponent({ permissions }: { permissions: string[] }) {
  const canManage = permissions.includes("cms:manage");
  const [activeTab, setActiveTab] = useState<CmsTab>("banners");

  if (!canManage) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>
            <h1>Access denied</h1>
          </CardTitle>
          <CardDescription>
            Your current role does not have permission to view this admin section.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const tabs: { id: CmsTab; label: string }[] = [
    { id: "banners", label: "Banners" },
    { id: "pages", label: "Pages" },
    { id: "faqs", label: "FAQs" },
    { id: "reviews", label: "Reviews" },
  ];

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Store Content</h1>
        <p className="text-sm text-muted-foreground">
          Manage storefront banners, static pages, FAQs, and curated product reviews.
        </p>
      </div>

      <div role="tablist" aria-label="Store Content" className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <Button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            variant={activeTab === tab.id ? "default" : "outline"}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {activeTab === "banners" ? <BannersTab /> : null}
      {activeTab === "pages" ? <PagesTab /> : null}
      {activeTab === "faqs" ? <FaqsTab /> : null}
      {activeTab === "reviews" ? <ReviewsTab /> : null}
    </section>
  );
}

const BANNER_PLACEMENT_ITEMS: Record<BannerFormValues["placement"], string> = {
  hero: "Homepage Top Banner",
  promo: "Promo",
};

function BannersTab() {
  const bannersQuery = useGetAdminBanners({ page: 1, page_size: 50 });
  const createBanner = useCreateBanner();
  const updateBanner = useUpdateBanner();
  const deleteBanner = useDeleteBanner();
  const [editing, setEditing] = useState<Banner | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BannerFormValues>({
    resolver: zodResolver(bannerFormSchema),
    defaultValues: {
      title: "",
      subtitle: "",
      image_url: "",
      link_url: "",
      placement: "hero",
      sort_order: 0,
      is_active: true,
    },
  });

  const saving = createBanner.isPending || updateBanner.isPending;

  const startEdit = (banner: Banner) => {
    setEditing(banner);
    reset({
      title: banner.title,
      subtitle: banner.subtitle ?? "",
      image_url: banner.image_url,
      link_url: banner.link_url ?? "",
      placement: banner.placement,
      sort_order: banner.sort_order,
      is_active: banner.is_active,
    });
  };

  const resetForm = () => {
    setEditing(null);
    reset({
      title: "",
      subtitle: "",
      image_url: "",
      link_url: "",
      placement: "hero",
      sort_order: 0,
      is_active: true,
    });
  };

  const onSubmit = async (values: BannerFormValues) => {
    const payload = {
      title: values.title.trim(),
      subtitle: values.subtitle.trim() || null,
      image_url: values.image_url.trim(),
      link_url: values.link_url.trim() || null,
      placement: values.placement,
      sort_order: values.sort_order,
      is_active: values.is_active,
    };
    try {
      if (editing) {
        await updateBanner.mutateAsync({ bannerId: editing.id, payload });
        toast.success("Banner updated.");
      } else {
        await createBanner.mutateAsync(payload);
        toast.success("Banner created.");
      }
      resetForm();
    } catch (error) {
      toastApiError(error, "Could not save changes.");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteBanner.mutateAsync(id);
      setConfirmDeleteId(null);
      toast.success("Banner deleted.");
    } catch (error) {
      toastApiError(error, "Could not delete item.");
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>
            {editing ? "Edit banner" : "Add banner"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="banner-title">Title</Label>
                <Input id="banner-title" disabled={saving} {...register("title")} />
                {errors.title?.message ? (
                  <p className="text-xs text-destructive">{errors.title.message}</p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="banner-subtitle">Subtitle (optional)</Label>
                <Input id="banner-subtitle" disabled={saving} {...register("subtitle")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="banner-image-url">Image URL</Label>
                <Input id="banner-image-url" disabled={saving} {...register("image_url")} />
                {errors.image_url?.message ? (
                  <p className="text-xs text-destructive">{errors.image_url.message}</p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="banner-link-url">Link URL (optional)</Label>
                <Input id="banner-link-url" disabled={saving} {...register("link_url")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="banner-placement">Placement</Label>
                <Controller
                  control={control}
                  name="placement"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      items={BANNER_PLACEMENT_ITEMS}
                      disabled={saving}
                      onValueChange={(value) => {
                        if (value === "hero" || value === "promo") {
                          field.onChange(value);
                        }
                      }}
                    >
                      <SelectTrigger id="banner-placement" className="h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="hero">
                          Homepage Top Banner
                        </SelectItem>
                        <SelectItem value="promo">
                          Promo
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="banner-sort-order">Sort order</Label>
                <Input
                  id="banner-sort-order"
                  type="number"
                  disabled={saving}
                  {...register("sort_order", { valueAsNumber: true })}
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                id="banner-is-active"
                type="checkbox"
                className="size-4 accent-primary"
                disabled={saving}
                {...register("is_active")}
              />
              <Label htmlFor="banner-is-active">Active</Label>
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </Button>
              {editing ? (
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          {bannersQuery.isPending ? (
            <Skeleton className="h-28 w-full" />
          ) : bannersQuery.isError ? (
            <p role="alert" className="text-sm text-destructive">
              Could not load data. Please try again.
            </p>
          ) : !bannersQuery.data || bannersQuery.data.items.length === 0 ? (
            <p className="text-sm text-muted-foreground">No banners yet.</p>
          ) : (
            <div className="divide-y divide-border">
              {bannersQuery.data.items.map((banner) => (
                <div
                  key={banner.id}
                  className="flex flex-wrap items-center justify-between gap-4 py-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{banner.title}</span>
                      <Badge variant="outline">
                        {BANNER_PLACEMENT_ITEMS[banner.placement] ?? banner.placement}
                      </Badge>
                      <Badge variant={banner.is_active ? "default" : "secondary"}>
                        {banner.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{banner.image_url}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {confirmDeleteId === banner.id ? (
                      <>
                        <span className="text-xs text-destructive">
                          Delete this banner?
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          disabled={deleteBanner.isPending}
                          onClick={() => handleDelete(banner.id)}
                        >
                          Confirm delete
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => startEdit(banner)}
                        >
                          Edit
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setConfirmDeleteId(banner.id)}
                        >
                          Delete
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function PagesTab() {
  const pagesQuery = useGetAdminPages({ page: 1, page_size: 50 });
  const [selectedSlug, setSelectedSlug] = useState<string>("about");

  const existingBySlug = new Map<string, CmsPage>();
  for (const page of pagesQuery.data?.items ?? []) {
    existingBySlug.set(page.slug, page);
  }

  const slugs = Array.from(
    new Set([...KNOWN_PAGE_SLUGS, ...Array.from(existingBySlug.keys())]),
  );
  const selectedPage = existingBySlug.get(selectedSlug) ?? null;

  if (pagesQuery.isPending) {
    return (
      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <Skeleton className="h-72 w-full rounded-xl" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  if (pagesQuery.isError) {
    return (
      <Card>
        <CardContent className="space-y-3 pt-6">
          <p role="alert" className="text-sm text-destructive">
            Could not load data. Please try again.
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => pagesQuery.refetch()}
          >
            Try again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
      <Card className="h-fit">
        <CardHeader>
          <CardTitle className="text-base">Pages</CardTitle>
          <CardDescription>Select a page below to edit its content.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-1.5">
          {slugs.map((slug) => {
            const page = existingBySlug.get(slug);
            return (
              <button
                key={slug}
                type="button"
                onClick={() => setSelectedSlug(slug)}
                className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors ${
                  selectedSlug === slug
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted"
                }`}
              >
                <span className="truncate">{page?.title || slug}</span>
                <span className="font-mono text-xs opacity-75">/{slug}</span>
              </button>
            );
          })}
        </CardContent>
      </Card>

      <PageEditorForm
        key={`${selectedSlug}:${selectedPage?.updated_at ?? "new"}`}
        slug={selectedSlug}
        page={selectedPage}
      />
    </div>
  );
}

function PageEditorForm({
  slug,
  page,
}: {
  slug: string;
  page: CmsPage | null;
}) {
  const updatePage = useUpdatePage();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CmsPageFormValues>({
    resolver: zodResolver(cmsPageFormSchema),
    defaultValues: {
      title: page?.title ?? "",
      content: page?.content ?? "",
      is_active: page?.is_active ?? true,
    },
  });

  const onSubmit = async (values: CmsPageFormValues) => {
    try {
      await updatePage.mutateAsync({
        slug,
        payload: {
          title: values.title.trim(),
          content: values.content.trim(),
          is_active: values.is_active,
        },
      });
      toast.success("Page saved.");
    } catch (error) {
      toastApiError(error, "Could not save changes.");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          Edit static page: <span className="font-mono">/{slug}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="cms-page-title">Page title</Label>
            <Input
              id="cms-page-title"
              disabled={updatePage.isPending}
              {...register("title")}
            />
            {errors.title?.message ? (
              <p className="text-xs text-destructive">{errors.title.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cms-page-content">Page content</Label>
            <textarea
              id="cms-page-content"
              rows={10}
              disabled={updatePage.isPending}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              {...register("content")}
            />
            {errors.content?.message ? (
              <p className="text-xs text-destructive">{errors.content.message}</p>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <input
              id="cms-page-active"
              type="checkbox"
              className="size-4 accent-primary"
              disabled={updatePage.isPending}
              {...register("is_active")}
            />
            <Label htmlFor="cms-page-active">Published</Label>
          </div>

          <Button type="submit" disabled={updatePage.isPending}>
            {updatePage.isPending ? "Saving..." : "Save"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function FaqsTab() {
  const faqsQuery = useGetAdminFaqs({ page: 1, page_size: 50 });
  const createFaq = useCreateFaq();
  const updateFaq = useUpdateFaq();
  const deleteFaq = useDeleteFaq();
  const [editing, setEditing] = useState<Faq | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FaqFormValues>({
    resolver: zodResolver(faqFormSchema),
    defaultValues: {
      question: "",
      answer: "",
      category: "",
      sort_order: 0,
      is_active: true,
    },
  });

  const saving = createFaq.isPending || updateFaq.isPending;

  const startEdit = (faq: Faq) => {
    setEditing(faq);
    reset({
      question: faq.question,
      answer: faq.answer,
      category: faq.category ?? "",
      sort_order: faq.sort_order,
      is_active: faq.is_active,
    });
  };

  const resetForm = () => {
    setEditing(null);
    reset({
      question: "",
      answer: "",
      category: "",
      sort_order: 0,
      is_active: true,
    });
  };

  const onSubmit = async (values: FaqFormValues) => {
    const payload = {
      question: values.question.trim(),
      answer: values.answer.trim(),
      category: values.category.trim() || null,
      sort_order: values.sort_order,
      is_active: values.is_active,
    };
    try {
      if (editing) {
        await updateFaq.mutateAsync({ faqId: editing.id, payload });
        toast.success("FAQ updated.");
      } else {
        await createFaq.mutateAsync(payload);
        toast.success("FAQ created.");
      }
      resetForm();
    } catch (error) {
      toastApiError(error, "Could not save changes.");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteFaq.mutateAsync(id);
      setConfirmDeleteId(null);
      toast.success("FAQ deleted.");
    } catch (error) {
      toastApiError(error, "Could not delete item.");
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>
            {editing ? "Edit FAQ" : "Add FAQ"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="faq-question">Question</Label>
              <Input id="faq-question" disabled={saving} {...register("question")} />
              {errors.question?.message ? (
                <p className="text-xs text-destructive">{errors.question.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="faq-answer">Answer</Label>
              <textarea
                id="faq-answer"
                rows={4}
                disabled={saving}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                {...register("answer")}
              />
              {errors.answer?.message ? (
                <p className="text-xs text-destructive">{errors.answer.message}</p>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="faq-category">Category (optional)</Label>
                <Input id="faq-category" disabled={saving} {...register("category")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="faq-sort-order">Sort order</Label>
                <Input
                  id="faq-sort-order"
                  type="number"
                  disabled={saving}
                  {...register("sort_order", { valueAsNumber: true })}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                id="faq-is-active"
                type="checkbox"
                className="size-4 accent-primary"
                disabled={saving}
                {...register("is_active")}
              />
              <Label htmlFor="faq-is-active">Active</Label>
            </div>

            <div className="flex gap-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </Button>
              {editing ? (
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          {faqsQuery.isPending ? (
            <Skeleton className="h-28 w-full" />
          ) : faqsQuery.isError ? (
            <p role="alert" className="text-sm text-destructive">
              Could not load data. Please try again.
            </p>
          ) : !faqsQuery.data || faqsQuery.data.items.length === 0 ? (
            <p className="text-sm text-muted-foreground">No FAQs yet.</p>
          ) : (
            <div className="divide-y divide-border">
              {faqsQuery.data.items.map((faq) => (
                <div
                  key={faq.id}
                  className="flex flex-wrap items-start justify-between gap-4 py-3"
                >
                  <div className="max-w-2xl space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{faq.question}</span>
                      {faq.category ? <Badge variant="outline">{faq.category}</Badge> : null}
                      <Badge variant={faq.is_active ? "default" : "secondary"}>
                        {faq.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{faq.answer}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {confirmDeleteId === faq.id ? (
                      <>
                        <span className="text-xs text-destructive">
                          Delete this FAQ?
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          disabled={deleteFaq.isPending}
                          onClick={() => handleDelete(faq.id)}
                        >
                          Confirm delete
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => startEdit(faq)}
                        >
                          Edit
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setConfirmDeleteId(faq.id)}
                        >
                          Delete
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ReviewsTab() {
  const reviewsQuery = useGetAdminReviews({ page: 1, page_size: 50 });
  const createReview = useCreateReview();
  const updateReview = useUpdateReview();
  const deleteReview = useDeleteReview();
  const [editing, setEditing] = useState<AdminReview | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AdminReviewFormValues>({
    resolver: zodResolver(adminReviewFormSchema),
    defaultValues: {
      product_id: 1,
      name: "",
      rating: 5,
      text: "",
      order_id: "",
      is_active: true,
    },
  });

  const saving = createReview.isPending || updateReview.isPending;

  const startEdit = (review: AdminReview) => {
    setEditing(review);
    reset({
      product_id: review.product_id,
      name: review.name,
      rating: review.rating,
      text: review.text,
      order_id: review.order_id !== null ? String(review.order_id) : "",
      is_active: review.is_active,
    });
  };

  const resetForm = () => {
    setEditing(null);
    reset({
      product_id: 1,
      name: "",
      rating: 5,
      text: "",
      order_id: "",
      is_active: true,
    });
  };

  const onSubmit = async (values: AdminReviewFormValues) => {
    const payload = {
      product_id: values.product_id,
      name: values.name.trim(),
      rating: values.rating,
      text: values.text.trim(),
      order_id:
        values.order_id.trim() === ""
          ? null
          : Number.parseInt(values.order_id.trim(), 10),
      is_active: values.is_active,
    };
    try {
      if (editing) {
        await updateReview.mutateAsync({ reviewId: editing.id, payload });
        toast.success("Review updated.");
      } else {
        await createReview.mutateAsync(payload);
        toast.success("Review created.");
      }
      resetForm();
    } catch (error) {
      toastApiError(error, "Could not save changes.");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteReview.mutateAsync(id);
      setConfirmDeleteId(null);
      toast.success("Review deleted.");
    } catch (error) {
      toastApiError(error, "Could not delete item.");
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>
            {editing ? "Edit review" : "Add review"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="review-product-id">
                  Product ID
                </Label>
                <Input
                  id="review-product-id"
                  type="number"
                  min={1}
                  disabled={saving}
                  {...register("product_id", { valueAsNumber: true })}
                />
                {errors.product_id?.message ? (
                  <p className="text-xs text-destructive">{errors.product_id.message}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="review-name">Reviewer name</Label>
                <Input id="review-name" disabled={saving} {...register("name")} />
                {errors.name?.message ? (
                  <p className="text-xs text-destructive">{errors.name.message}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="review-rating">Rating (1–5)</Label>
                <Input
                  id="review-rating"
                  type="number"
                  min={1}
                  max={5}
                  disabled={saving}
                  {...register("rating", { valueAsNumber: true })}
                />
                {errors.rating?.message ? (
                  <p className="text-xs text-destructive">{errors.rating.message}</p>
                ) : null}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="review-order-id">
                Delivered Order ID (optional, for verified badge)
              </Label>
              <Input
                id="review-order-id"
                type="text"
                inputMode="numeric"
                disabled={saving}
                {...register("order_id")}
              />
              {errors.order_id?.message ? (
                <p className="text-xs text-destructive">{errors.order_id.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="review-text">Review text</Label>
              <textarea
                id="review-text"
                rows={4}
                disabled={saving}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                {...register("text")}
              />
              {errors.text?.message ? (
                <p className="text-xs text-destructive">{errors.text.message}</p>
              ) : null}
            </div>

            <div className="flex items-center gap-2">
              <input
                id="review-is-active"
                type="checkbox"
                className="size-4 accent-primary"
                disabled={saving}
                {...register("is_active")}
              />
              <Label htmlFor="review-is-active">Active</Label>
            </div>

            <div className="flex gap-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </Button>
              {editing ? (
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          {reviewsQuery.isPending ? (
            <Skeleton className="h-28 w-full" />
          ) : reviewsQuery.isError ? (
            <p role="alert" className="text-sm text-destructive">
              Could not load data. Please try again.
            </p>
          ) : !reviewsQuery.data || reviewsQuery.data.items.length === 0 ? (
            <p className="text-sm text-muted-foreground">No reviews yet.</p>
          ) : (
            <div className="divide-y divide-border">
              {reviewsQuery.data.items.map((review) => (
                <div
                  key={review.id}
                  className="flex flex-wrap items-start justify-between gap-4 py-3"
                >
                  <div className="max-w-2xl space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{review.name}</span>
                      <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
                        {"★".repeat(review.rating)}
                        {"☆".repeat(Math.max(0, 5 - review.rating))}
                      </span>
                      {review.is_verified_purchase ? (
                        <Badge variant="default">
                          Verified purchase
                        </Badge>
                      ) : null}
                      <Badge variant={review.is_active ? "outline" : "secondary"}>
                        {review.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {review.product_name} (Product #{review.product_id})
                      {review.order_id !== null ? ` · Order #${review.order_id}` : ""}
                    </p>
                    <p className="text-sm">{review.text}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {confirmDeleteId === review.id ? (
                      <>
                        <span className="text-xs text-destructive">
                          Delete this review?
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          disabled={deleteReview.isPending}
                          onClick={() => handleDelete(review.id)}
                        >
                          Confirm delete
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => startEdit(review)}
                        >
                          Edit
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setConfirmDeleteId(review.id)}
                        >
                          Delete
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
