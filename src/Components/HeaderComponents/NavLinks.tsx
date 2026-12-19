"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { NAV_LINKS, isNavLinkActive } from "@/Components/HeaderComponents/navConfig";
import { en } from "@/lib/i18n/en";
import { cn } from "@/lib/utils";

export function NavLinks() {
  const pathname = usePathname();

  return (
    <nav aria-label={en.nav.menu} className="hidden items-center gap-1 md:flex">
      {NAV_LINKS.map((link) => {
        const active = isNavLinkActive(pathname, link.href);

        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex min-h-10 items-center rounded-full px-4 text-sm font-medium transition-colors",
              active
                ? "bg-secondary text-secondary-foreground shadow-xs"
                : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
