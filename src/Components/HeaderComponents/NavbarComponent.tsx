import { Cpu, Heart } from "lucide-react";
import Link from "next/link";

import { CartButton } from "@/Components/CartComponents/CartButton";
import { CustomerNavAuth } from "@/Components/HeaderComponents/CustomerNavAuth";
import { MobileNav } from "@/Components/HeaderComponents/MobileNav";
import { NavLinks } from "@/Components/HeaderComponents/NavLinks";
import { ThemeToggle } from "@/Components/HeaderComponents/ThemeToggle";
import { StorefrontSearch } from "@/Components/SearchComponents/StorefrontSearch";
import { en } from "@/lib/i18n/en";

export function NavbarComponent() {
  return (
    <div className="border-b border-border/70 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex w-full max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:gap-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label={en.brand.name}>
          <span className="grid size-10 place-items-center rounded-full bg-linear-to-br from-violet-500 via-indigo-500 to-sky-400 text-white shadow-sm ring-1 ring-white/40">
            <Cpu size={20} strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="leading-none">
            <span className="block text-lg font-extrabold tracking-tight">
              <span className="text-foreground">{en.brand.namePrimary}</span>
              <span className="text-indigo-600 dark:text-indigo-300">{en.brand.nameAccent}</span>
            </span>
            <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.32em] text-muted-foreground">
              {en.brand.location}
            </span>
          </span>
        </Link>

        <NavLinks />

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <div className="hidden w-56 lg:block xl:w-64">
            <StorefrontSearch />
          </div>
          <span
            className="hidden size-10 place-items-center text-foreground/80 sm:grid"
            aria-hidden="true"
          >
            <Heart size={19} aria-hidden="true" />
          </span>
          <CartButton />
          <ThemeToggle />
          <CustomerNavAuth />
          <MobileNav />
        </div>
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 pb-3 sm:px-6 lg:hidden">
        <StorefrontSearch compact />
      </div>
    </div>
  );
}
