import Link from "next/link";

import { buttonVariants } from "@/Components/ui/button";
import { en } from "@/lib/i18n/en";

export default function AccountOrderNotFound() {
  return (
    <div className="mx-auto max-w-lg py-20 text-center">
      <h1 className="font-heading text-2xl font-semibold">
        {en.account.orderDetail.notFoundTitle}
      </h1>
      <p className="mt-2 text-muted-foreground">
        {en.account.orderDetail.notFoundDescription}
      </p>
      <Link
        href="/account"
        className={buttonVariants({ className: "mt-6 min-h-11" })}
      >
        {en.account.orderDetail.backToAccount}
      </Link>
    </div>
  );
}
