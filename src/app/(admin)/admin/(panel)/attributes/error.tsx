"use client";

import { Button } from "@/Components/ui/button";

export default function AdminAttributesError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section
      role="alert"
      className="mx-auto max-w-lg space-y-4 rounded-lg border border-border bg-card p-6"
    >
      <h1 className="text-xl font-semibold">Something went wrong</h1>
      <p className="text-sm text-muted-foreground">
        Unable to load category attributes. Please try again.
      </p>
      <Button type="button" onClick={reset}>
        Retry
      </Button>
    </section>
  );
}
