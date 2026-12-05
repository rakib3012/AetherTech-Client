import Link from "next/link";

import { buttonVariants } from "@/Components/ui/button";
import { en } from "@/lib/i18n/en";

export function HomeComponent() {
  return (
    <section className="flex flex-col items-start justify-center gap-6 py-16 sm:py-24">
      <div className="max-w-2xl space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {en.home.title}
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">{en.home.subtitle}</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Link href="/login" className={buttonVariants({ variant: "default", size: "lg" })}>
          {en.home.accountCta}
        </Link>
        <Link href="/register" className={buttonVariants({ variant: "outline", size: "lg" })}>
          {en.home.registerCta}
        </Link>
      </div>
    </section>
  );
}
