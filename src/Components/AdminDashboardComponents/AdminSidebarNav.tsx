"use client";

import {
  Audit01Icon,
  ClipboardListIcon,
  DashboardSquare01Icon,
  Folder01Icon,
  Settings01Icon,
  Shield01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  ChevronDown,
  Menu,
  ShieldAlert,
  Truck,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Badge } from "@/Components/ui/badge";
import { cn } from "@/lib/utils";

interface AdminSidebarNavProps {
  permissions: string[];
  role: string;
  onNavigate?: () => void;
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

export function AdminSidebarNav({
  permissions,
  role,
  onNavigate,
}: AdminSidebarNavProps) {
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
  const canManageUsers =
    permissions.includes("user:manage_operators") ||
    permissions.includes("user:manage_admins");
  const canAccessUsers =
    canManageUsers || permissions.includes("account:change_own_password");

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
      label: "Specs & Filters",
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
      label: "Store Content",
      icon: Folder01Icon,
      visible: permissions.includes("cms:manage"),
    },
    {
      href: "/admin/users",
      label: canManageUsers ? "Staff Users" : "My Password",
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
        onClick={onNavigate}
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
      className="flex flex-1 flex-col gap-1 overflow-y-auto p-3.5"
    >
      {primaryItems.filter((item) => item.visible).map(renderNavLink)}

      {canViewInventory ? (
        <div className="flex shrink-0 flex-col items-stretch gap-1">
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
              "flex w-full shrink-0 items-center justify-between gap-2.5 rounded-md px-3.5 py-2.5 text-sm transition-colors",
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
              className="ml-4 flex shrink-0 flex-col items-stretch gap-0.5 border-l border-sidebar-border pl-3"
            >
              {inventorySubItems
                .filter((subItem) => subItem.visible)
                .map((subItem) => (
                  <Link
                    key={subItem.href}
                    href={subItem.href}
                    aria-current={subItem.active ? "page" : undefined}
                    onClick={onNavigate}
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

      {role === "super_admin" ? (
        <span
          aria-disabled="true"
          className="flex shrink-0 cursor-not-allowed items-center justify-between gap-2 rounded-md px-3.5 py-2.5 text-sm font-medium text-sidebar-foreground/60"
        >
          <span className="flex items-center gap-3">
            <HugeiconsIcon icon={Audit01Icon} size={18} />
            <span>Audit Logs</span>
          </span>
          <span className="rounded-full border border-sidebar-border bg-sidebar-accent/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-sidebar-foreground/75">
            Soon
          </span>
        </span>
      ) : null}
    </nav>
  );
}

interface AdminMobileNavDrawerProps {
  permissions: string[];
  role: string;
  adminName: string;
  adminRoleLabel: string;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function AdminMobileNavDrawer({
  permissions,
  role,
  adminName,
  adminRoleLabel,
}: AdminMobileNavDrawerProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const triggerElement = triggerRef.current;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }

      if (event.key === "Tab" && drawerRef.current) {
        const focusable = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      triggerElement?.focus();
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label="Open navigation menu"
        aria-expanded={open}
        aria-controls="admin-mobile-drawer"
        onClick={() => setOpen(true)}
        className="inline-flex size-9 cursor-pointer items-center justify-center rounded-md border border-border bg-background text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
      >
        <Menu className="size-5" aria-hidden="true" />
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            aria-hidden="true"
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
          />

          <div
            ref={drawerRef}
            id="admin-mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Admin navigation"
            className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground shadow-xl"
          >
            <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-sidebar-border px-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <HugeiconsIcon icon={Shield01Icon} size={16} />
                </div>
                <span className="text-sm font-semibold tracking-tight text-sidebar-foreground">
                  AetherTech Admin
                </span>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setOpen(false)}
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 border-b border-sidebar-border px-4 py-2.5">
              <span className="truncate text-xs font-semibold text-sidebar-foreground">
                {adminName}
              </span>
              <Badge variant="secondary" className="shrink-0 text-[11px]">
                {adminRoleLabel}
              </Badge>
            </div>

            <AdminSidebarNav
              permissions={permissions}
              role={role}
              onNavigate={() => setOpen(false)}
            />
          </div>
        </div>
      ) : null}
    </>
  );
}
