"use client";

import { Cpu, Heart } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { CartButton } from "@/Components/CartComponents/CartButton";
import { CustomerNavAuth } from "@/Components/HeaderComponents/CustomerNavAuth";
import { MobileNav } from "@/Components/HeaderComponents/MobileNav";
import { NavLinks } from "@/Components/HeaderComponents/NavLinks";
import { ThemeToggle } from "@/Components/HeaderComponents/ThemeToggle";
import { StorefrontSearch } from "@/Components/SearchComponents/StorefrontSearch";
import { Button } from "@/Components/ui/button";

export function NavbarComponent() {
  const [hiddenOnMobile, setHiddenOnMobile] = useState(false);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    lastScrollYRef.current = Math.max(window.scrollY, 0);

    const handleScroll = () => {
      const currentY = Math.max(window.scrollY, 0);
      const lastY = lastScrollYRef.current;

      if (currentY <= 80) {
        setHiddenOnMobile(false);
        lastScrollYRef.current = currentY;
        return;
      }

      if (currentY > lastY + 8) {
        setHiddenOnMobile(true);
        lastScrollYRef.current = currentY;
      } else if (currentY < lastY - 8) {
        setHiddenOnMobile(false);
        lastScrollYRef.current = currentY;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b border-border/70 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 transition-transform duration-200 ease-out motion-reduce:transition-none focus-within:translate-y-0 ${
        hiddenOnMobile ? "-translate-y-full md:translate-y-0" : "translate-y-0"
      }`}
    >
      <div className="mx-auto flex w-full max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:gap-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="AetherTech">
          <span className="grid size-10 place-items-center rounded-full bg-linear-to-br from-violet-500 via-indigo-500 to-sky-400 text-white shadow-sm ring-1 ring-white/40">
            <Cpu size={20} strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="leading-none">
            <span className="block text-lg font-extrabold tracking-tight">
              <span className="text-foreground">Aether</span>
              <span className="text-indigo-600 dark:text-indigo-300">Tech</span>
            </span>
            <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.32em] text-muted-foreground">
              Dhaka
            </span>
          </span>
        </Link>

        <NavLinks />

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <div className="hidden w-56 lg:block xl:w-64">
            <StorefrontSearch />
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="hidden rounded-full bg-card sm:inline-flex"
            aria-label="Wishlist"
            title="Wishlist — coming soon"
            onClick={() => toast.info("Wishlist is coming soon.")}
          >
            <Heart size={18} aria-hidden="true" />
          </Button>
          <CartButton />
          <ThemeToggle />
          <CustomerNavAuth />
          <MobileNav />
        </div>
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 pb-3 sm:px-6 lg:hidden">
        <StorefrontSearch compact />
      </div>
    </header>
  );
}
