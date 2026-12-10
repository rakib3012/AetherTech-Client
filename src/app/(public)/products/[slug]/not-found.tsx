import Link from "next/link";

import { buttonVariants } from "@/Components/ui/button";
import { en } from "@/lib/i18n/en";

export default function ProductNotFound() {
  return (
    <div className="mx-auto max-w-lg py-20 text-center">
      <h1 className="text-2xl font-semibold">{en.common.notFoundTitle}</h1>
      <p className="mt-2 text-muted-foreground">{en.common.notFoundDescription}</p>
      <Link href="/shop" className={buttonVariants({ className: "mt-6 min-h-11" })}>
        {en.common.backHome}
      </Link>
    </div>
  );
}
