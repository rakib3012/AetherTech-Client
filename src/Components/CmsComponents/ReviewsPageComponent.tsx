"use client";

import Link from "next/link";
import { useState } from "react";

import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import { Card, CardContent } from "@/Components/ui/card";
import { useGetPublicReviews } from "@/lib/hooks/api/cms/getPublicReviews";
import type { PublicReviewListResponse } from "@/lib/types/cmsTypes";

const DHAKA_DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "Asia/Dhaka",
});

interface ReviewsPageComponentProps {
  initialData: PublicReviewListResponse;
}

export function ReviewsPageComponent({
  initialData,
}: ReviewsPageComponentProps) {
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | undefined>(
    undefined,
  );
  const [page, setPage] = useState(1);

  const isDefaultView = selectedCategoryId === undefined && page === 1;
  const reviewsQuery = useGetPublicReviews(
    {
      page,
      page_size: initialData.page_size || 20,
      category_id: selectedCategoryId,
    },
    {
      initialData: isDefaultView ? initialData : undefined,
    },
  );

  const data = reviewsQuery.data ?? initialData;
  const categories = data.categories ?? [];
  const totalPages = Math.max(1, Math.ceil(data.total / (data.page_size || 20)));

  return (
    <section className="space-y-8 py-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">Customer Reviews</h1>
          <p className="text-sm text-muted-foreground">
            See what customers say about our products and Cash on Delivery
            experience.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card px-5 py-3 text-right">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Average rating
          </p>
          {data.total_reviews > 0 ? (
            <>
              <p className="text-2xl font-bold">
                {data.average_rating.toFixed(1)}{" "}
                <span className="text-base text-amber-500">★</span>
              </p>
              <p className="text-xs text-muted-foreground">
                {data.total_reviews === 1
                  ? "1 review"
                  : `${data.total_reviews} reviews`}
              </p>
            </>
          ) : (
            <>
              <p className="text-2xl font-bold text-muted-foreground">—</p>
              <p className="text-xs text-muted-foreground">No reviews yet</p>
            </>
          )}
        </div>
      </header>

      {categories.length > 0 ? (
        <div
          role="tablist"
          aria-label="Category"
          className="flex flex-wrap gap-2"
        >
          <Button
            type="button"
            role="tab"
            aria-selected={selectedCategoryId === undefined}
            variant={selectedCategoryId === undefined ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setSelectedCategoryId(undefined);
              setPage(1);
            }}
          >
            All categories
          </Button>
          {categories.map((category) => (
            <Button
              key={category.category_id}
              type="button"
              role="tab"
              aria-selected={selectedCategoryId === category.category_id}
              variant={
                selectedCategoryId === category.category_id ? "default" : "outline"
              }
              size="sm"
              onClick={() => {
                setSelectedCategoryId(category.category_id);
                setPage(1);
              }}
            >
              {category.category_name} ({category.review_count})
            </Button>
          ))}
        </div>
      ) : null}

      {reviewsQuery.isError ? (
        <div role="alert" className="space-y-2 rounded-lg border border-border p-6">
          <p className="text-sm text-destructive">
            Could not load reviews right now. Please try again.
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => reviewsQuery.refetch()}
          >
            Try again
          </Button>
        </div>
      ) : data.items.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-10 text-center">
          <h2 className="text-lg font-semibold">No reviews yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Check back soon as we add customer reviews.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.items.map((review) => (
            <Card key={review.id}>
              <CardContent className="space-y-3 pt-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{review.name}</span>
                    {review.is_verified_purchase === true ? (
                      <Badge variant="default">Verified purchase</Badge>
                    ) : null}
                  </div>
                  <span
                    aria-label={`${review.rating} out of 5 stars`}
                    className="text-sm font-medium text-amber-500"
                  >
                    {"★".repeat(review.rating)}
                    {"☆".repeat(Math.max(0, 5 - review.rating))}
                  </span>
                </div>

                <p className="text-sm leading-6 text-foreground/90">{review.text}</p>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
                  <Link
                    href={`/products/${encodeURIComponent(review.product_slug)}`}
                    className="font-medium text-primary hover:underline"
                  >
                    {review.product_name}
                  </Link>
                  <time dateTime={review.created_at}>
                    {DHAKA_DATE_FORMATTER.format(new Date(review.created_at))}
                  </time>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {totalPages > 1 ? (
        <div className="flex items-center justify-between border-t border-border pt-4 text-sm">
          <span className="text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
