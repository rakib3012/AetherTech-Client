"use client";

import Link from "next/link";

import { Button, buttonVariants } from "@/Components/ui/button";
import { en } from "@/lib/i18n/en";

export default function AccountOrderDetailError({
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
        {en.account.orderDetail.loadError}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button className="min-h-11" onClick={reset}>
          {en.common.retry}
        </Button>
        <Link
          href="/account"
          className={buttonVariants({
            variant: "outline",
            className: "min-h-11",
          })}
        >
          {en.account.orderDetail.backToAccount}
        </Link>
      </div>
    </div>
  );
}
