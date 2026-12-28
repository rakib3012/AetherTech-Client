"use client";

import Link from "next/link";

import { Button, buttonVariants } from "@/Components/ui/button";

export default function CustomerRegisterError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="mx-auto flex min-h-[50vh] w-full max-w-md flex-col items-center justify-center gap-4 text-center">
      <h1 className="text-xl font-semibold text-foreground">Something went wrong</h1>
      <p className="text-sm text-muted-foreground">
        We could not complete your request right now. Please try again.
      </p>
      <div className="flex items-center gap-3">
        <Button type="button" onClick={() => reset()}>
          Try again
        </Button>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          Back to shop
        </Link>
      </div>
    </section>
  );
}
