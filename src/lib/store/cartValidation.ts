import type { CartValidatePayload } from "@/lib/types/cartTypes";
import type { CartItem } from "@/lib/store/cartStore";

export type DeliveryZone = CartValidatePayload["delivery_zone"];

export function createCartValidationPayload(
  items: CartItem[],
  deliveryZone: DeliveryZone,
  couponCode?: string | null,
): CartValidatePayload {
  const normalizedCode = couponCode?.trim() || null;
  return {
    delivery_zone: deliveryZone,
    items: items.map(({ variantId, quantity }) => ({
      variant_id: variantId,
      quantity,
    })),
    ...(normalizedCode ? { coupon_code: normalizedCode } : {}),
  };
}

export function getCartValidationSignature(payload: CartValidatePayload): string {
  return JSON.stringify(payload);
}

/**
 * Parses a decimal money string (e.g. "1234.50") into exact integer paisa
 * without floating-point arithmetic.
 */
export function parseMoneyToPaisa(value: string | null | undefined): number {
  if (!value) return 0;
  const trimmed = value.trim();
  const match = /^(-?)(\d+)(?:\.(\d+))?$/.exec(trimmed);
  if (!match) return 0;
  const sign = match[1] === "-" ? -1 : 1;
  const whole = Number.parseInt(match[2], 10);
  const frac = Number.parseInt((match[3] ?? "").padEnd(2, "0").slice(0, 2), 10);
  return sign * (whole * 100 + frac);
}

export function formatPaisaToDecimal(paisa: number): string {
  const clamped = Math.max(0, Math.trunc(paisa));
  const whole = Math.floor(clamped / 100);
  const frac = String(clamped % 100).padStart(2, "0");
  return `${whole}.${frac}`;
}

export interface DiscountBreakdown {
  offerDiscountPaisa: number;
  offerDiscount: string;
  couponDiscountPaisa: number;
  couponDiscount: string;
}

/**
 * Splits server-returned total `discount` (offer + coupon) into display-only
 * `offerDiscount` and `couponDiscount` using exact integer paisa math.
 */
export function getDiscountBreakdown(
  totalDiscount: string,
  couponDiscount: string,
): DiscountBreakdown {
  const totalDiscountPaisa = Math.max(0, parseMoneyToPaisa(totalDiscount));
  const couponDiscountPaisa = Math.max(0, parseMoneyToPaisa(couponDiscount));
  const offerDiscountPaisa = Math.max(0, totalDiscountPaisa - couponDiscountPaisa);
  return {
    offerDiscountPaisa,
    offerDiscount: formatPaisaToDecimal(offerDiscountPaisa),
    couponDiscountPaisa,
    couponDiscount: formatPaisaToDecimal(couponDiscountPaisa),
  };
}
