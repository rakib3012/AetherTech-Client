import Link from "next/link";

import { CustomerNavAuth } from "@/Components/HeaderComponents/CustomerNavAuth";
import { en } from "@/lib/i18n/en";

export function NavbarComponent() {
  return (
    <div className="border-b border-border bg-card">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-lg font-bold tracking-tight text-foreground">
            {en.brand.name}
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground sm:flex">
            <Link href="/" className="transition-colors hover:text-foreground">
              {en.nav.shop}
            </Link>
          </nav>
        </div>

        <CustomerNavAuth />
      </div>
    </div>
  );
}
