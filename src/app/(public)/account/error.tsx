"use client";

import { Button } from "@/Components/ui/button";

export default function AccountError({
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
        We could not complete your request right now. Please try again.
      </p>
      <Button className="mt-6 min-h-11" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
