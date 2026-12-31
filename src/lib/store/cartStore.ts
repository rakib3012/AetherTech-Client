"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { DeliveryZone } from "@/lib/store/cartValidation";

export type CartItem = {
  variantId: number;
  quantity: number;
};

type CartState = {
  items: CartItem[];
  deliveryZone: DeliveryZone;
  isOpen: boolean;
  hydrated: boolean;
  add: (variantId: number, quantity?: number) => void;
  setQuantity: (variantId: number, quantity: number) => void;
  replaceVariant: (oldVariantId: number, newVariantId: number) => void;
  setDeliveryZone: (deliveryZone: DeliveryZone) => void;
  remove: (variantId: number) => void;
  clear: () => void;
  open: () => void;
  close: () => void;
  setHydrated: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      deliveryZone: "dhaka",
      isOpen: false,
      hydrated: false,
      add: (variantId, quantity = 1) =>
        set((state) => {
          const item = state.items.find((entry) => entry.variantId === variantId);
          return {
            items: item
              ? state.items.map((entry) =>
                  entry.variantId === variantId
                    ? { ...entry, quantity: entry.quantity + quantity }
                    : entry,
                )
              : [...state.items, { variantId, quantity }],
          };
        }),
      setQuantity: (variantId, quantity) =>
        set((state) => ({
          items:
            quantity < 1
              ? state.items.filter((item) => item.variantId !== variantId)
              : state.items.map((item) =>
                  item.variantId === variantId ? { ...item, quantity } : item,
                ),
        })),
      replaceVariant: (oldVariantId, newVariantId) =>
        set((state) => {
          if (oldVariantId === newVariantId) return state;
          const oldItem = state.items.find(
            (entry) => entry.variantId === oldVariantId,
          );
          if (!oldItem) return state;

          const hasTarget = state.items.some(
            (entry) => entry.variantId === newVariantId,
          );
          if (hasTarget) {
            return {
              items: state.items
                .filter((entry) => entry.variantId !== oldVariantId)
                .map((entry) =>
                  entry.variantId === newVariantId
                    ? { ...entry, quantity: entry.quantity + oldItem.quantity }
                    : entry,
                ),
            };
          }

          return {
            items: state.items.map((entry) =>
              entry.variantId === oldVariantId
                ? { variantId: newVariantId, quantity: oldItem.quantity }
                : entry,
            ),
          };
        }),
      setDeliveryZone: (deliveryZone) => set({ deliveryZone }),
      remove: (variantId) =>
        set((state) => ({
          items: state.items.filter((item) => item.variantId !== variantId),
        })),
      clear: () => set({ items: [] }),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
      setHydrated: () => set({ hydrated: true }),
    }),
    {
      name: "aethertech-cart",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        deliveryZone: state.deliveryZone,
      }),
      skipHydration: true,
    },
  ),
);
