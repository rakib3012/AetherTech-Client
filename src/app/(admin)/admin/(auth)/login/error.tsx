"use client";

import Link from "next/link";

import { Button, buttonVariants } from "@/Components/ui/button";

export default function AdminLoginError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-xl font-semibold text-foreground">Something went wrong</h1>
      <p className="text-sm text-muted-foreground">
        We could not complete your request right now. Please try again.
      </p>
      <div className="flex items-center gap-3">
        <Button type="button" onClick={() => reset()}>
          Try again
        </Button>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          Back to shop
        </Link>
      </div>
    </main>
  );
}
