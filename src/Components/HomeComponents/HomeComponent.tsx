import Link from "next/link";

import { buttonVariants } from "@/Components/ui/button";
import { en } from "@/lib/i18n/en";

export function HomeComponent() {
  return (
    <section className="flex flex-col items-start justify-center gap-8 py-20 sm:py-28">
      <div className="max-w-2xl space-y-4">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
          {en.home.title}
        </h1>
        <p className="text-base text-muted-foreground sm:text-lg">{en.home.subtitle}</p>
      </div>

      <div className="flex flex-wrap items-center gap-4">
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
