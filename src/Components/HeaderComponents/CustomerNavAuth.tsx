"use client";

import { UserIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";

import { CustomerLogoutButton } from "@/Components/AuthComponents/CustomerLogoutButton";
import { buttonVariants } from "@/Components/ui/button";
import { useCustomerMe } from "@/lib/hooks/api/auth/me";
import { en } from "@/lib/i18n/en";

export function CustomerNavAuth() {
  const { data: customer } = useCustomerMe();

  if (customer) {
    return (
      <div className="flex items-center gap-2.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
          <HugeiconsIcon icon={UserIcon} size={14} />
          <span>{customer.name}</span>
        </span>
        <CustomerLogoutButton />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5">
      <Link href="/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>
        {en.nav.customerLogin}
      </Link>
      <Link href="/register" className={buttonVariants({ variant: "default", size: "sm" })}>
        {en.nav.customerRegister}
      </Link>
    </div>
  );
}
