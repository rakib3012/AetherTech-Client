"use client";

import { Button } from "@/Components/ui/button";
import { en } from "@/lib/i18n/en";

export default function AdminCollectionsError({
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
      <h1 className="text-xl font-semibold">{en.common.somethingWentWrong}</h1>
      <p className="text-sm text-muted-foreground">
        Unable to load the collections page. Try again.
      </p>
      <Button type="button" onClick={reset}>
        {en.common.retry}
      </Button>
    </section>
  );
}
