"use client";

import { Menu } from "@base-ui/react/menu";
import { ChevronDown, LogOut, User as UserIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { primaryPillClass } from "@/Components/HeaderComponents/navConfig";
import { buttonVariants } from "@/Components/ui/button";
import { ApiError } from "@/lib/api/client";
import { useCustomerLogout } from "@/lib/hooks/api/auth/logout";
import { useCustomerMe } from "@/lib/hooks/api/auth/me";
import { en } from "@/lib/i18n/en";
import { cn } from "@/lib/utils";

export function CustomerNavAuth() {
  const router = useRouter();
  const { data: customer } = useCustomerMe();
  const { mutateAsync: logoutCustomer, isPending } = useCustomerLogout();

  async function handleLogout() {
    try {
      await logoutCustomer();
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

  if (customer) {
    return (
      <div className="hidden items-center sm:flex">
        <Menu.Root modal={false}>
          <Menu.Trigger
            type="button"
            aria-label={en.nav.account}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-3 text-sm font-medium text-foreground shadow-xs transition-colors hover:bg-secondary/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <UserIcon size={16} className="shrink-0 text-muted-foreground" aria-hidden="true" />
            <span className="max-w-28 truncate">{customer.name}</span>
            <ChevronDown size={14} className="shrink-0 text-muted-foreground" aria-hidden="true" />
          </Menu.Trigger>

          <Menu.Portal>
            <Menu.Positioner align="end" sideOffset={8} className="z-50">
              <Menu.Popup className="z-50 min-w-48 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-md outline-none">
                <div className="px-2.5 py-1.5">
                  <p className="truncate text-sm font-medium text-foreground">{customer.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{customer.phone}</p>
                </div>

                <Menu.Separator className="my-1 h-px bg-border" />

                <Menu.Item
                  render={<Link href="/account" />}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-foreground outline-none transition-colors data-highlighted:bg-accent data-highlighted:text-accent-foreground"
                >
                  <UserIcon size={16} aria-hidden="true" />
                  <span>{en.nav.account}</span>
                </Menu.Item>

                <Menu.Separator className="my-1 h-px bg-border" />

                <Menu.Item
                  disabled={isPending}
                  onClick={handleLogout}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-destructive outline-none transition-colors data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-destructive/10 data-highlighted:text-destructive"
                >
                  <LogOut size={16} aria-hidden="true" />
                  <span>{isPending ? en.common.signingOut : en.common.signOut}</span>
                </Menu.Item>
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
      </div>
    );
  }

  return (
    <div className="hidden items-center gap-2 sm:flex">
      <Link
        href="/login"
        className={cn(buttonVariants({ variant: "outline", size: "sm" }), "rounded-full bg-card")}
      >
        {en.nav.customerLogin}
      </Link>
      <Link
        href="/register"
        className={cn(
          buttonVariants({ size: "sm" }),
          primaryPillClass,
          "text-xs sm:text-sm",
        )}
      >
        {en.nav.customerRegister}
      </Link>
    </div>
  );
}
