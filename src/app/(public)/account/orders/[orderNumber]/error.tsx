"use client";

import Link from "next/link";

import { Button, buttonVariants } from "@/Components/ui/button";

export default function AccountOrderDetailError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div role="alert" className="mx-auto max-w-lg py-20 text-center">
      <h1 className="font-heading text-2xl font-semibold">
        Something went wrong
      </h1>
      <p className="mt-2 text-muted-foreground">
        Could not load this order. Please try again.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button className="min-h-11" onClick={reset}>
          Try again
        </Button>
        <Link
          href="/account"
          className={buttonVariants({
            variant: "outline",
            className: "min-h-11",
          })}
        >
          Back to my account
        </Link>
      </div>
    </div>
  );
}
