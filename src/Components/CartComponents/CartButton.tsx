"use client";

import { ShoppingCart } from "lucide-react";

import { Button } from "@/Components/ui/button";
import { en } from "@/lib/i18n/en";
import { useCartStore } from "@/lib/store/cartStore";

export function CartButton() {
  const items = useCartStore((state) => state.items);
  const hydrated = useCartStore((state) => state.hydrated);
  const open = useCartStore((state) => state.open);
  const count = hydrated ? items.reduce((total, item) => total + item.quantity, 0) : 0;

  return (
    <Button
      id="header-cart-button"
      type="button"
      variant="ghost"
      size="icon"
      className="relative rounded-full"
      aria-label={`${en.nav.cart}: ${en.cart.itemCount(count)}`}
      onClick={open}
    >
      <ShoppingCart size={20} aria-hidden="true" />
      <span className="absolute -top-0.5 -right-0.5 grid min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] leading-4 font-bold text-accent-foreground">
        {count}
      </span>
    </Button>
  );
}
