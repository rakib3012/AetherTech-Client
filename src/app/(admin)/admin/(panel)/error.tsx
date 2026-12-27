"use client";

import Link from "next/link";

import { Button, buttonVariants } from "@/Components/ui/button";

export default function AdminPanelError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
      <h1 className="text-xl font-semibold text-foreground">Something went wrong</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        We could not complete your request right now. Please try again.
      </p>
      <div className="flex items-center gap-3">
        <Button type="button" onClick={() => reset()}>
          Try again
        </Button>
        <Link href="/admin/login" className={buttonVariants({ variant: "outline" })}>
          Go to login
        </Link>
      </div>
    </div>
  );
}
