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
import { ChevronDown, ShieldAlert, Truck, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { cn } from "@/lib/utils";

interface AdminSidebarNavProps {
  permissions: string[];
}

interface SidebarNavItem {
  href: string;
  label: string;
  icon?: IconSvgElement;
  lucideIcon?: LucideIcon;
  visible: boolean;
}

interface InventorySubItem {
  href: string;
  label: string;
  visible: boolean;
  active: boolean;
}

function isSidebarItemActive(pathname: string, href: string): boolean {
  if (href === "/admin") {
    return pathname === "/admin";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminSidebarNav({ permissions }: AdminSidebarNavProps) {
  const pathname = usePathname();
  const isInventoryRoute = pathname.startsWith("/admin/inventory");

  const [inventoryToggle, setInventoryToggle] = useState<{
    inInventory: boolean;
    open: boolean;
  }>({
    inInventory: isInventoryRoute,
    open: isInventoryRoute,
  });

  const isInventoryOpen =
    inventoryToggle.inInventory === isInventoryRoute
      ? inventoryToggle.open
      : isInventoryRoute;

  const canViewProducts =
    permissions.includes("product:manage") ||
    permissions.includes("inventory:view");
  const canViewInventory = permissions.includes("inventory:view");
  const canAccessStockIn =
    permissions.includes("inventory:stock_in") ||
    permissions.includes("inventory:adjust");
  const canManageCatalog = permissions.includes("catalog:manage");
  const canAccessUsers =
    permissions.includes("user:manage_operators") ||
    permissions.includes("user:manage_admins") ||
    permissions.includes("account:change_own_password");

  const canAccessRiskCenter =
    permissions.includes("customer:block") ||
    permissions.includes("settings:manage") ||
    permissions.includes("order:view");

  const primaryItems: SidebarNavItem[] = [
    {
      href: "/admin",
      label: "Overview",
      icon: DashboardSquare01Icon,
      visible: true,
    },
    {
      href: "/admin/orders",
      label: "Orders",
      icon: ClipboardListIcon,
      visible: permissions.includes("order:view"),
    },
    {
      href: "/admin/courier",
      label: "Courier",
      lucideIcon: Truck,
      visible: permissions.includes("courier:reconcile"),
    },
    {
      href: "/admin/risk",
      label: "Risk Center",
      lucideIcon: ShieldAlert,
      visible: canAccessRiskCenter,
    },
    {
      href: "/admin/products",
      label: "Products",
      icon: Folder01Icon,
      visible: canViewProducts,
    },
  ];

  const inventorySubItems: InventorySubItem[] = [
    {
      href: "/admin/inventory",
      label: "Overview",
      visible: canViewInventory,
      active: pathname === "/admin/inventory",
    },
    {
      href: "/admin/inventory/stock-in",
      label: "Stock In",
      visible: canAccessStockIn,
      active: pathname.startsWith("/admin/inventory/stock-in"),
    },
    {
      href: "/admin/inventory/ledger",
      label: "Stock Ledger",
      visible: canViewInventory,
      active: pathname.startsWith("/admin/inventory/ledger"),
    },
  ];

  const secondaryItems: SidebarNavItem[] = [
    {
      href: "/admin/categories",
      label: "Categories",
      icon: Folder01Icon,
      visible: canManageCatalog,
    },
    {
      href: "/admin/brands",
      label: "Brands",
      icon: Folder01Icon,
      visible: canManageCatalog,
    },
    {
      href: "/admin/attributes",
      label: "Attributes",
      icon: Folder01Icon,
      visible: canManageCatalog,
    },
    {
      href: "/admin/collections",
      label: "Collections",
      icon: Folder01Icon,
      visible: canManageCatalog,
    },
    {
      href: "/admin/coupons",
      label: "Coupons",
      icon: ClipboardListIcon,
      visible: permissions.includes("coupon:manage"),
    },
    {
      href: "/admin/cms",
      label: "CMS",
      icon: Folder01Icon,
      visible: permissions.includes("cms:manage"),
    },
    {
      href: "/admin/users",
      label: "Staff Users",
      icon: UserGroupIcon,
      visible: canAccessUsers,
    },
    {
      href: "/admin/settings",
      label: "Settings",
      icon: Settings01Icon,
      visible: permissions.includes("settings:manage"),
    },
  ];

  const renderNavLink = (item: SidebarNavItem) => {
    const active = isSidebarItemActive(pathname, item.href);
    const LucideIconComponent = item.lucideIcon;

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
        {LucideIconComponent ? (
          <LucideIconComponent aria-hidden="true" className="size-[18px] shrink-0" />
        ) : item.icon ? (
          <HugeiconsIcon icon={item.icon} size={18} />
        ) : null}
        <span>{item.label}</span>
      </Link>
    );
  };

  return (
    <nav
      aria-label="Admin navigation"
      className="flex flex-1 flex-row gap-1.5 overflow-x-auto p-3.5 md:flex-col md:overflow-x-visible md:overflow-y-auto"
    >
      {primaryItems.filter((item) => item.visible).map(renderNavLink)}

      {canViewInventory ? (
        <div className="flex shrink-0 flex-row items-center gap-1 md:flex-col md:items-stretch md:gap-1">
          <button
            type="button"
            aria-expanded={isInventoryOpen}
            aria-controls="admin-inventory-submenu"
            onClick={() =>
              setInventoryToggle({
                inInventory: isInventoryRoute,
                open: !isInventoryOpen,
              })
            }
            className={cn(
              "flex shrink-0 items-center justify-between gap-2.5 rounded-md px-3.5 py-2.5 text-sm transition-colors md:w-full",
              isInventoryRoute
                ? "bg-sidebar-accent/60 font-semibold text-sidebar-accent-foreground"
                : "font-medium text-sidebar-foreground hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground",
            )}
          >
            <span className="flex items-center gap-3">
              <HugeiconsIcon icon={Folder01Icon} size={18} />
              <span>Inventory</span>
            </span>
            <ChevronDown
              aria-hidden="true"
              className={cn(
                "size-4 shrink-0 transition-transform duration-200",
                isInventoryOpen && "rotate-180",
              )}
            />
          </button>

          {isInventoryOpen ? (
            <div
              id="admin-inventory-submenu"
              className="flex shrink-0 flex-row items-center gap-1 border-l border-sidebar-border pl-1.5 md:ml-4 md:flex-col md:items-stretch md:gap-0.5 md:pl-3"
            >
              {inventorySubItems
                .filter((subItem) => subItem.visible)
                .map((subItem) => (
                  <Link
                    key={subItem.href}
                    href={subItem.href}
                    aria-current={subItem.active ? "page" : undefined}
                    className={cn(
                      "flex shrink-0 items-center rounded-md px-3 py-2 text-sm transition-colors",
                      subItem.active
                        ? "bg-sidebar-accent font-semibold text-sidebar-accent-foreground"
                        : "font-medium text-sidebar-foreground/85 hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground",
                    )}
                  >
                    {subItem.label}
                  </Link>
                ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {secondaryItems.filter((item) => item.visible).map(renderNavLink)}

      <span
        aria-disabled="true"
        className="flex shrink-0 cursor-not-allowed items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium text-sidebar-foreground/60"
      >
        <HugeiconsIcon icon={Audit01Icon} size={18} />
        <span>Audit Logs</span>
      </span>
    </nav>
  );
}
