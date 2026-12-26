"use client";

import { User as UserIcon } from "lucide-react";
import Link from "next/link";

import { CustomerLogoutButton } from "@/Components/AuthComponents/CustomerLogoutButton";
import { primaryPillClass } from "@/Components/HeaderComponents/navConfig";
import { buttonVariants } from "@/Components/ui/button";
import { useCustomerMe } from "@/lib/hooks/api/auth/me";
import { en } from "@/lib/i18n/en";
import { cn } from "@/lib/utils";

export function CustomerNavAuth() {
  const { data: customer } = useCustomerMe();

  if (customer) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/account"
          className="hidden items-center gap-2 rounded-full px-2.5 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:inline-flex"
        >
          <UserIcon size={16} aria-hidden="true" />
          <span className="max-w-24 truncate">{customer.name}</span>
        </Link>
        <CustomerLogoutButton />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/login"
        className={cn(buttonVariants({ variant: "outline", size: "sm" }), "hidden rounded-full bg-card sm:inline-flex")}
      >
        {en.nav.customerLogin}
      </Link>
      <Link
        href="/register"
        className={cn(
          buttonVariants({ size: "sm" }),
          primaryPillClass,
          "hidden text-xs sm:inline-flex sm:text-sm",
        )}
      >
        {en.nav.customerRegister}
      </Link>
    </div>
  );
}
