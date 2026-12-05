"use client";

import Link from "next/link";

import { Button, buttonVariants } from "@/Components/ui/button";
import { en } from "@/lib/i18n/en";

export default function AdminPanelError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
      <h1 className="text-xl font-semibold text-foreground">{en.common.somethingWentWrong}</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        {en.common.somethingWentWrongDescription}
      </p>
      <div className="flex items-center gap-3">
        <Button type="button" onClick={() => reset()}>
          {en.common.retry}
        </Button>
        <Link href="/admin/login" className={buttonVariants({ variant: "outline" })}>
          {en.common.goToLogin}
        </Link>
      </div>
    </div>
  );
}
