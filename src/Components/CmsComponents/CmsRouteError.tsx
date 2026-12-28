"use client";

import { Button } from "@/Components/ui/button";

export function CmsRouteError({ reset }: { reset: () => void }) {
  return (
    <section
      role="alert"
      className="mx-auto my-12 max-w-lg space-y-4 rounded-xl border border-border bg-card p-6"
    >
      <h1 className="text-xl font-semibold">Something went wrong</h1>
      <p className="text-sm text-muted-foreground">
        We could not complete your request right now. Please try again.
      </p>
      <Button type="button" onClick={reset}>
        Try again
      </Button>
    </section>
  );
}
