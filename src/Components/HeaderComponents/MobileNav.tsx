"use client";

import { LogOut, Menu, User as UserIcon, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  NAV_LINKS,
  isNavLinkActive,
  primaryPillClass,
} from "@/Components/HeaderComponents/navConfig";
import { Button, buttonVariants } from "@/Components/ui/button";
import { ApiError } from "@/lib/api/client";
import { useCustomerLogout } from "@/lib/hooks/api/auth/logout";
import { useCustomerMe } from "@/lib/hooks/api/auth/me";
import { en } from "@/lib/i18n/en";
import { cn } from "@/lib/utils";

export function MobileNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: customer } = useCustomerMe();
  const { mutateAsync: logoutCustomer, isPending: isLoggingOut } = useCustomerLogout();
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  async function handleLogout() {
    try {
      await logoutCustomer();
      close();
      toast.success(en.customerAuth.logoutSuccess);
      router.push("/login");
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        toast.error(error.detail || en.errors.unexpected);
        return;
      }
      toast.error(en.errors.unexpected);
    }
  }

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  return (
    <div className="relative md:hidden">
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="rounded-full bg-card"
        aria-label={open ? en.nav.closeMenu : en.nav.openMenu}
        aria-expanded={open}
        aria-controls="mobile-nav-panel"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
      </Button>

      {open ? (
        <>
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            className="fixed inset-0 z-40 cursor-default bg-transparent"
            onClick={close}
          />
          <div
            id="mobile-nav-panel"
            className="absolute top-full right-0 z-50 mt-2 w-[min(18rem,calc(100vw-2rem))] rounded-2xl border border-border bg-card p-2 shadow-lg"
          >
            <nav aria-label={en.nav.menu} className="flex flex-col gap-0.5">
              {NAV_LINKS.map((link) => {
                const active = isNavLinkActive(pathname, link.href);

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    onClick={close}
                    className={cn(
                      "inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-medium transition-colors",
                      active
                        ? "bg-secondary text-secondary-foreground"
                        : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {customer ? (
              <div className="mt-2 flex flex-col gap-1 border-t border-border/70 pt-2">
                <Link
                  href="/account"
                  aria-current={isNavLinkActive(pathname, "/account") ? "page" : undefined}
                  onClick={close}
                  className={cn(
                    "flex min-h-11 items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                    isNavLinkActive(pathname, "/account")
                      ? "bg-secondary text-secondary-foreground"
                      : "text-foreground hover:bg-secondary/60",
                  )}
                >
                  <UserIcon size={16} className="shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{en.nav.account}</span>
                    <span className="block truncate text-xs font-normal text-muted-foreground">
                      {customer.name}
                    </span>
                  </span>
                </Link>
                <button
                  type="button"
                  disabled={isLoggingOut}
                  onClick={handleLogout}
                  className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 text-left text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
                >
                  <LogOut size={16} className="shrink-0" aria-hidden="true" />
                  <span>{isLoggingOut ? en.common.signingOut : en.common.signOut}</span>
                </button>
              </div>
            ) : (
              <div className="mt-2 flex flex-col gap-2 border-t border-border/70 pt-2 sm:hidden">
                <Link
                  href="/login"
                  onClick={close}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "rounded-full bg-card",
                  )}
                >
                  {en.nav.customerLogin}
                </Link>
                <Link
                  href="/register"
                  onClick={close}
                  className={cn(buttonVariants({ size: "sm" }), primaryPillClass)}
                >
                  {en.nav.customerRegister}
                </Link>
              </div>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}
