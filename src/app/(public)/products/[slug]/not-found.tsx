import Link from "next/link";

import { buttonVariants } from "@/Components/ui/button";

export default function ProductNotFound() {
  return (
    <div className="mx-auto max-w-lg py-20 text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-muted-foreground">
        The page you are looking for does not exist or may have moved.
      </p>
      <Link href="/shop" className={buttonVariants({ className: "mt-6 min-h-11" })}>
        Back to shop
      </Link>
    </div>
  );
}
