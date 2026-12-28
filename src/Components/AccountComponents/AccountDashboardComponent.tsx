"use client";

import { ShieldCheck } from "lucide-react";

import { AccountAddressesSection } from "@/Components/AccountComponents/AccountAddressesSection";
import { AccountOrdersSection } from "@/Components/AccountComponents/AccountOrdersSection";
import { AccountProfileForm } from "@/Components/AccountComponents/AccountProfileForm";
import { Badge } from "@/Components/ui/badge";
import { useCustomerMe } from "@/lib/hooks/api/auth/me";
import type { CustomerUser } from "@/lib/types/authTypes";
import { getVisibleTrustBadge } from "@/lib/validation/accountSchemas";

const TRUST_BADGE_LABELS = {
  Trusted: "Trusted customer",
  VIP: "VIP customer",
} as const;

interface AccountDashboardComponentProps {
  initialCustomer: CustomerUser;
}

export function AccountDashboardComponent({
  initialCustomer,
}: AccountDashboardComponentProps) {
  const { data } = useCustomerMe({ initialData: initialCustomer });
  const customer = data ?? initialCustomer;
  const visibleBadge = getVisibleTrustBadge(customer.trust_level);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 py-8">
      <header className="flex flex-col gap-2 border-b border-border pb-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {customer.name}
          </h1>
          {visibleBadge ? (
            <Badge
              variant={visibleBadge === "VIP" ? "default" : "secondary"}
              className="gap-1"
            >
              <ShieldCheck size={14} aria-hidden="true" />
              {TRUST_BADGE_LABELS[visibleBadge]}
            </Badge>
          ) : null}
        </div>
        <p className="text-sm text-muted-foreground">
          {customer.phone}
          {customer.email ? ` · ${customer.email}` : ""}
        </p>
        <p className="text-sm text-muted-foreground">
          Manage your profile, saved delivery addresses, and orders placed while
          signed in.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start">
        <AccountProfileForm customer={customer} />

        <div className="flex flex-col gap-6">
          <AccountAddressesSection />
          <AccountOrdersSection />
        </div>
      </div>
    </div>
  );
}
