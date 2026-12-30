import type { AdminOrderStatus } from "@/lib/types/adminOrderTypes";

export const ORDER_STATUSES: readonly AdminOrderStatus[] = [
  "Pending",
  "Confirmed",
  "Hold",
  "Sent to courier",
  "Shipped",
  "Delivered",
  "Returned",
  "Cancelled",
  "Fake",
];

const TRANSITION_TARGETS: Record<AdminOrderStatus, readonly AdminOrderStatus[]> = {
  Pending: ["Confirmed", "Hold", "Cancelled", "Fake"],
  Hold: ["Confirmed", "Cancelled"],
  Confirmed: ["Sent to courier", "Hold", "Cancelled"],
  "Sent to courier": ["Shipped", "Delivered", "Returned", "Hold", "Cancelled"],
  Shipped: ["Delivered", "Returned", "Hold"],
  Delivered: [],
  Returned: [],
  Cancelled: [],
  Fake: [],
};

const TARGET_PERMISSIONS: Partial<Record<AdminOrderStatus, string>> = {
  Confirmed: "order:update_status",
  Hold: "order:update_status",
  Cancelled: "order:cancel",
  Fake: "order:mark_fake",
  "Sent to courier": "order:dispatch",
  Shipped: "order:update_status",
  Delivered: "order:update_status",
  Returned: "order:update_status",
};

export const HIGH_VALUE_CONFIRM_THRESHOLD = 10000;

export const DUPLICATE_ACTION_ALLOWED_STATUSES: readonly AdminOrderStatus[] = [
  "Pending",
  "Hold",
  "Confirmed",
];

export function canTakeDuplicateQuickAction(
  status: AdminOrderStatus,
  duplicateOfId: number | null | undefined,
  duplicateOfOrderNumber: string | null | undefined,
  permissions: readonly string[],
): boolean {
  return (
    duplicateOfId != null &&
    Boolean(duplicateOfOrderNumber) &&
    permissions.includes("order:update_status") &&
    permissions.includes("order:cancel") &&
    DUPLICATE_ACTION_ALLOWED_STATUSES.includes(status)
  );
}

/**
 * Mirrors the backend's M1 state/value rules for rendering only.
 * The backend remains authoritative; editing totals is not allowed in the UI.
 */
export function getAllowedTransitions(
  status: AdminOrderStatus,
  total: string,
  permissions: readonly string[],
): AdminOrderStatus[] {
  const allowed = new Set(permissions);
  return TRANSITION_TARGETS[status].filter((target) => {
    const required = TARGET_PERMISSIONS[target];
    if (!required || !allowed.has(required)) return false;
    if (
      target === "Confirmed" &&
      Number(total) >= HIGH_VALUE_CONFIRM_THRESHOLD &&
      !allowed.has("order:confirm_high_value")
    ) {
      return false;
    }
    return true;
  });
}

export function canEditCustomerFields(role: string): boolean {
  return role !== "operator";
}

export function formatBdt(value: string): string {
  const [wholeRaw = "0", fractionRaw = ""] = value.trim().split(".");
  const negative = wholeRaw.startsWith("-");
  const digits = wholeRaw.replace(/\D/g, "") || "0";
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const fraction = `${fractionRaw}00`.slice(0, 2);
  return `${negative ? "-" : ""}৳${grouped}.${fraction}`;
}

export function formatDhakaDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export function buildWhatsAppUrl(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  const international = digits.startsWith("880")
    ? digits
    : digits.startsWith("0")
      ? `88${digits}`
      : `880${digits}`;
  return `https://wa.me/${international}`;
}

export function buildVariantLabel(options: Record<string, string>, sku: string): string {
  const optionText = Object.entries(options)
    .map(([key, value]) => `${key}: ${value}`)
    .join(", ");
  return optionText ? `${optionText} · ${sku}` : sku;
}
