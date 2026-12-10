import type { CartValidatePayload } from "@/lib/types/cartTypes";
import type { CartItem } from "@/lib/store/cartStore";

export type DeliveryZone = CartValidatePayload["delivery_zone"];

export function createCartValidationPayload(
  items: CartItem[],
  deliveryZone: DeliveryZone,
): CartValidatePayload {
  return {
    delivery_zone: deliveryZone,
    items: items.map(({ variantId, quantity }) => ({
      variant_id: variantId,
      quantity,
    })),
  };
}

export function getCartValidationSignature(payload: CartValidatePayload): string {
  return JSON.stringify(payload);
}
