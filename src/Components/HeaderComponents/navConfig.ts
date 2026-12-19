import { en } from "@/lib/i18n/en";

export const NAV_LINKS = [
  { href: "/", label: en.nav.home },
  { href: "/shop", label: en.nav.shop },
  { href: "/offers", label: en.nav.offers },
] as const;

export function isNavLinkActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

/** Deep-blue call to action pill shared by the header and the mobile menu. */
export const primaryPillClass =
  "rounded-full bg-blue-600 px-4 text-white shadow-xs hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400";
