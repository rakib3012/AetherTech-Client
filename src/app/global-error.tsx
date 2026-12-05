"use client";

import { en } from "@/lib/i18n/en";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center text-foreground">
        <h1 className="text-xl font-semibold">{en.common.somethingWentWrong}</h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          {en.common.somethingWentWrongDescription}
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-4 inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
        >
          {en.common.retry}
        </button>
      </body>
    </html>
  );
}
