import Link from "next/link";

import { buttonVariants } from "@/Components/ui/button";

export default function AdminOrderNotFound() {
  return (
    <section className="mx-auto max-w-lg space-y-4 rounded-lg border border-border bg-card p-6">
      <h1 className="text-xl font-semibold">Order not found</h1>
      <p className="text-sm text-muted-foreground">
        The requested order does not exist or has been removed.
      </p>
      <Link href="/admin/orders" className={buttonVariants({ variant: "outline" })}>
        Back to orders
      </Link>
    </section>
  );
}
