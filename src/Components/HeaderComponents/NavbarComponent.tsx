import Link from "next/link";

import { CustomerNavAuth } from "@/Components/HeaderComponents/CustomerNavAuth";
import { en } from "@/lib/i18n/en";

export function NavbarComponent() {
  return (
    <div className="border-b border-border bg-card">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-base font-semibold tracking-tight text-foreground">
            {en.brand.name}
          </Link>
          <nav className="hidden items-center gap-4 text-xs font-medium text-muted-foreground sm:flex">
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
