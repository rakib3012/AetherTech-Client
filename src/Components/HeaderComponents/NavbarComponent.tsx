import Link from "next/link";

import { CartButton } from "@/Components/CartComponents/CartButton";
import { CustomerNavAuth } from "@/Components/HeaderComponents/CustomerNavAuth";
import { StorefrontSearch } from "@/Components/SearchComponents/StorefrontSearch";
import { en } from "@/lib/i18n/en";

export function NavbarComponent() {
  return (
    <div className="border-b border-border bg-card">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-x-5 gap-y-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-lg font-bold tracking-tight text-foreground">
            {en.brand.name}
          </Link>
          <nav aria-label={en.nav.shop} className="flex items-center gap-3 text-sm font-medium">
            <Link href="/shop" className="min-h-11 inline-flex items-center hover:text-primary">
              {en.nav.shop}
            </Link>
            <Link href="/offers" className="min-h-11 inline-flex items-center hover:text-primary">
              {en.nav.offers}
            </Link>
          </nav>
        </div>
        <div className="order-last w-full md:order-none md:min-w-56 md:flex-1">
          <StorefrontSearch />
        </div>
        <div className="ml-auto flex items-center gap-2">
          <CartButton />
          <CustomerNavAuth />
        </div>
      </div>
    </div>
  );
}
