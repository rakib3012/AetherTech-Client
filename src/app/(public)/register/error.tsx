"use client";

import Link from "next/link";

import { Button, buttonVariants } from "@/Components/ui/button";
import { en } from "@/lib/i18n/en";

export default function CustomerRegisterError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="mx-auto flex min-h-[50vh] w-full max-w-md flex-col items-center justify-center gap-4 text-center">
      <h1 className="text-xl font-semibold text-foreground">{en.common.somethingWentWrong}</h1>
      <p className="text-sm text-muted-foreground">{en.common.somethingWentWrongDescription}</p>
      <div className="flex items-center gap-3">
        <Button type="button" onClick={() => reset()}>
          {en.common.retry}
        </Button>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          {en.common.backHome}
        </Link>
      </div>
    </section>
  );
}
