"use client";

import { Button } from "@/Components/ui/button";

export default function AdminCourierError({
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
      <h1 className="text-xl font-semibold">
        Courier page could not be loaded
      </h1>
      <p className="text-sm text-muted-foreground">
        Something went wrong. Please try again.
      </p>
      <Button onClick={reset}>Try again</Button>
    </section>
  );
}
