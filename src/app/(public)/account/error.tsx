"use client";

import { Button } from "@/Components/ui/button";
import { en } from "@/lib/i18n/en";

export default function AccountError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div role="alert" className="mx-auto max-w-lg py-20 text-center">
      <h1 className="font-heading text-2xl font-semibold">
        {en.common.somethingWentWrong}
      </h1>
      <p className="mt-2 text-muted-foreground">
        {en.common.somethingWentWrongDescription}
      </p>
      <Button className="mt-6 min-h-11" onClick={reset}>
        {en.common.retry}
      </Button>
    </div>
  );
}
