import Link from "next/link";

import { en } from "@/lib/i18n/en";

export function FooterComponent() {
  return (
    <div className="border-t border-border bg-muted/20 py-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="space-y-1">
          <span className="block font-semibold text-foreground">{en.brand.name}</span>
          <span>{en.brand.tagline}</span>
        </div>
        <nav aria-label={en.nav.footer} className="flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/shop" className="min-h-11 inline-flex items-center hover:text-foreground">
            {en.nav.shop}
          </Link>
          <Link href="/offers" className="min-h-11 inline-flex items-center hover:text-foreground">
            {en.nav.offers}
          </Link>
        </nav>
      </div>
    </div>
  );
}
