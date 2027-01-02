"use client";

import { Menu } from "@base-ui/react/menu";
import { LogOut, Moon, Sun } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { ApiError } from "@/lib/api/client";
import { useAdminLogout } from "@/lib/hooks/api/adminAuth/logout";

const THEME_STORAGE_KEY = "aethertech-theme";

interface AdminTopBarMenuProps {
  name: string;
  role: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "AD";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function toggleTheme(): void {
  const isDark = document.documentElement.classList.toggle("dark");

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
  } catch {
    // localStorage can be unavailable (private mode); the theme still applies for this session.
  }
}

function formatAdminRole(role: string): string {
  switch (role) {
    case "super_admin":
      return "Super Admin";
    case "admin":
      return "Admin";
    case "operator":
      return "Operator";
    default:
      return role
        .split("_")
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
  }
}

export function AdminTopBarMenu({ name, role }: AdminTopBarMenuProps) {
  const router = useRouter();
  const { mutateAsync: logoutAdmin, isPending } = useAdminLogout();
  const initials = getInitials(name);
  const formattedRole = formatAdminRole(role);

  async function handleLogout() {
    try {
      await logoutAdmin();
      toast.dismiss();
      toast.success("Signed out of admin panel.");
      router.push("/admin/login");
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        toast.dismiss();
        toast.error(
          error.detail || "An unexpected error occurred. Please try again.",
        );
        if (error.status === 401) {
          router.push("/admin/login?reason=expired");
          router.refresh();
        }
        return;
      }
      toast.error("An unexpected error occurred. Please try again.");
    }
  }

  return (
    <Menu.Root modal={false}>
      <Menu.Trigger
        type="button"
        aria-label="Open account menu"
        title={`${name} (${formattedRole})`}
        className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-border bg-secondary text-xs font-semibold tracking-wide text-secondary-foreground transition-all hover:border-foreground/30 hover:ring-2 hover:ring-ring/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {initials}
      </Menu.Trigger>

      <Menu.Portal>
        <Menu.Positioner align="end" sideOffset={8} className="z-50">
          <Menu.Popup className="z-50 min-w-48 rounded-lg border border-border bg-popover p-1.5 text-popover-foreground shadow-md outline-none">
            <div className="px-2.5 py-1.5">
              <p className="truncate text-sm font-semibold text-popover-foreground">
                {name}
              </p>
              <p className="text-xs text-muted-foreground">{formattedRole}</p>
            </div>

            <Menu.Separator className="my-1 h-px bg-border" />
            <Menu.Item
              onClick={toggleTheme}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium outline-none transition-colors data-highlighted:bg-accent data-highlighted:text-accent-foreground"
            >
              <span className="flex items-center gap-2.5 dark:hidden">
                <Moon className="size-4" aria-hidden="true" />
                <span>Dark mode</span>
              </span>
              <span className="hidden items-center gap-2.5 dark:flex">
                <Sun className="size-4" aria-hidden="true" />
                <span>Light mode</span>
              </span>
            </Menu.Item>

            <Menu.Separator className="my-1 h-px bg-border" />

            <Menu.Item
              disabled={isPending}
              onClick={handleLogout}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium text-destructive outline-none transition-colors data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-destructive/10 data-highlighted:text-destructive"
            >
              <LogOut className="size-4" aria-hidden="true" />
              <span>{isPending ? "Signing out..." : "Log out"}</span>
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
