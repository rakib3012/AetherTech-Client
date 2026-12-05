"use client";

import Link from "next/link";

import { Button } from "@/Components/ui/button";
import { en } from "@/lib/i18n/en";

export default function RootError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-xl font-semibold text-foreground">{en.common.somethingWentWrong}</h1>
      <p className="text-sm text-muted-foreground">{en.common.somethingWentWrongDescription}</p>
      <div className="flex items-center gap-3">
        <Button type="button" onClick={() => reset()}>
          {en.common.retry}
        </Button>
        <Link
          href="/"
          className="inline-flex h-8 items-center justify-center rounded-md border border-border px-3 text-xs font-medium hover:bg-muted"
        >
          {en.common.backHome}
        </Link>
      </div>
    </main>
  );
}
