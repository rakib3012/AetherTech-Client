"use client";

import {
  Audit01Icon,
  ClipboardListIcon,
  DashboardSquare01Icon,
  Folder01Icon,
  Settings01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { en } from "@/lib/i18n/en";
import { cn } from "@/lib/utils";

interface AdminSidebarNavProps {
  permissions: string[];
}

interface SidebarNavItem {
  href: string;
  label: string;
  icon: IconSvgElement;
  visible: boolean;
}

function isSidebarItemActive(pathname: string, href: string): boolean {
  if (href === "/admin") {
    return pathname === "/admin";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminSidebarNav({ permissions }: AdminSidebarNavProps) {
  const pathname = usePathname();

  const canViewProducts =
    permissions.includes("product:manage") ||
    permissions.includes("inventory:view");
  const canManageCatalog = permissions.includes("catalog:manage");
  const canAccessUsers =
    permissions.includes("user:manage_operators") ||
    permissions.includes("user:manage_admins") ||
    permissions.includes("account:change_own_password");

  const items: SidebarNavItem[] = [
    {
      href: "/admin",
      label: en.nav.adminDashboard,
      icon: DashboardSquare01Icon,
      visible: true,
    },
    {
      href: "/admin/orders",
      label: en.nav.adminOrders,
      icon: ClipboardListIcon,
      visible: permissions.includes("order:view"),
    },
    {
      href: "/admin/products",
      label: en.nav.adminProducts,
      icon: Folder01Icon,
      visible: canViewProducts,
    },
    {
      href: "/admin/inventory",
      label: en.nav.adminInventory,
      icon: Folder01Icon,
      visible: permissions.includes("inventory:view"),
    },
    {
      href: "/admin/categories",
      label: en.nav.adminCategories,
      icon: Folder01Icon,
      visible: canManageCatalog,
    },
    {
      href: "/admin/brands",
      label: en.nav.adminBrands,
      icon: Folder01Icon,
      visible: canManageCatalog,
    },
    {
      href: "/admin/attributes",
      label: en.nav.adminAttributes,
      icon: Folder01Icon,
      visible: canManageCatalog,
    },
    {
      href: "/admin/collections",
      label: en.nav.adminCollections,
      icon: Folder01Icon,
      visible: canManageCatalog,
    },
    {
      href: "/admin/coupons",
      label: en.nav.adminCoupons,
      icon: ClipboardListIcon,
      visible: permissions.includes("coupon:manage"),
    },
    {
      href: "/admin/cms",
      label: en.nav.adminCms,
      icon: Folder01Icon,
      visible: permissions.includes("cms:manage"),
    },
    {
      href: "/admin/users",
      label: en.nav.adminUsers,
      icon: UserGroupIcon,
      visible: canAccessUsers,
    },
    {
      href: "/admin/settings",
      label: en.nav.adminSettings,
      icon: Settings01Icon,
      visible: permissions.includes("settings:manage"),
    },
  ];

  return (
    <nav
      aria-label="Admin navigation"
      className="flex flex-1 flex-row gap-1.5 overflow-x-auto p-3.5 md:flex-col md:overflow-x-visible md:overflow-y-auto"
    >
      {items
        .filter((item) => item.visible)
        .map((item) => {
          const active = isSidebarItemActive(pathname, item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex shrink-0 items-center gap-3 rounded-md px-3.5 py-2.5 text-sm transition-colors",
                active
                  ? "bg-sidebar-accent font-semibold text-sidebar-accent-foreground"
                  : "font-medium text-sidebar-foreground hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground",
              )}
            >
              <HugeiconsIcon icon={item.icon} size={18} />
              <span>{item.label}</span>
            </Link>
          );
        })}

      <span
        aria-disabled="true"
        className="flex shrink-0 cursor-not-allowed items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium text-sidebar-foreground/60"
      >
        <HugeiconsIcon icon={Audit01Icon} size={18} />
        <span>{en.nav.adminAuditLogs}</span>
      </span>
    </nav>
  );
}
