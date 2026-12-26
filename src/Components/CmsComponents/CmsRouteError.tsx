"use client";

import { Button } from "@/Components/ui/button";
import { en } from "@/lib/i18n/en";

export function CmsRouteError({ reset }: { reset: () => void }) {
  return (
    <section
      role="alert"
      className="mx-auto my-12 max-w-lg space-y-4 rounded-xl border border-border bg-card p-6"
    >
      <h1 className="text-xl font-semibold">{en.common.somethingWentWrong}</h1>
      <p className="text-sm text-muted-foreground">
        {en.common.somethingWentWrongDescription}
      </p>
      <Button type="button" onClick={reset}>
        {en.common.retry}
      </Button>
    </section>
  );
}
