import type { OrderCreateResponse } from "@/lib/types/orderTypes";

export const LAST_ORDER_STORAGE_KEY = "aethertech-last-order";

function isOrderResponse(value: unknown): value is OrderCreateResponse {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.order_number === "string" &&
    typeof record.total === "string" &&
    typeof record.subtotal === "string" &&
    typeof record.delivery_charge === "string" &&
    typeof record.delivery_reason === "string" &&
    Array.isArray(record.items)
  );
}

/** Remember the server-confirmed order so the success page can show it without an extra API call. */
export function saveLastOrder(order: OrderCreateResponse): void {
  try {
    window.sessionStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(order));
  } catch {
    // Storage can be unavailable (private mode); the order itself is already placed.
  }
}

export function readLastOrder(): OrderCreateResponse | null {
  try {
    const raw = window.sessionStorage.getItem(LAST_ORDER_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isOrderResponse(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function clearLastOrder(): void {
  try {
    window.sessionStorage.removeItem(LAST_ORDER_STORAGE_KEY);
  } catch {
    // Nothing to clear when storage is unavailable.
  }
}
