import Link from "next/link";

import { buttonVariants } from "@/Components/ui/button";

export default function AdminProductNotFound() {
  return (
    <section className="mx-auto max-w-lg space-y-4 rounded-lg border border-border bg-card p-6">
      <h1 className="text-xl font-semibold">Product not found</h1>
      <p className="text-sm text-muted-foreground">
        The requested product ID is invalid or no longer exists.
      </p>
      <Link
        href="/admin/products"
        className={buttonVariants({ variant: "outline" })}
      >
        Back to products
      </Link>
    </section>
  );
}
