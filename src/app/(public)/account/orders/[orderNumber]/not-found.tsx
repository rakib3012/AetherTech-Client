import Link from "next/link";

import { buttonVariants } from "@/Components/ui/button";

export default function AccountOrderNotFound() {
  return (
    <div className="mx-auto max-w-lg py-20 text-center">
      <h1 className="font-heading text-2xl font-semibold">
        Order not found
      </h1>
      <p className="mt-2 text-muted-foreground">
        We could not find this order in your account. Guest orders are not linked to accounts.
      </p>
      <Link
        href="/account"
        className={buttonVariants({ className: "mt-6 min-h-11" })}
      >
        Back to my account
      </Link>
    </div>
  );
}
