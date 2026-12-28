import Link from "next/link";

import { buttonVariants } from "@/Components/ui/button";

export default function RootNotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-xl font-semibold text-foreground">Page not found</h1>
      <p className="text-sm text-muted-foreground">
        The page you are looking for does not exist or may have moved.
      </p>
      <Link href="/" className={buttonVariants({ variant: "default" })}>
        Back to shop
      </Link>
    </main>
  );
}
