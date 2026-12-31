"use client";

import { ShoppingCart } from "lucide-react";

import { Button } from "@/Components/ui/button";
import { useCartStore } from "@/lib/store/cartStore";

export function CartButton() {
  const items = useCartStore((state) => state.items);
  const hydrated = useCartStore((state) => state.hydrated);
  const open = useCartStore((state) => state.open);
  const count = hydrated ? items.reduce((total, item) => total + item.quantity, 0) : 0;
  const itemLabel = count === 1 ? "1 item" : `${count} items`;

  return (
    <Button
      id="header-cart-button"
      type="button"
      variant="outline"
      size="icon"
      className="relative rounded-full bg-card"
      aria-label={`Cart: ${itemLabel}`}
      onClick={open}
    >
      <ShoppingCart size={18} aria-hidden="true" />
      <span className="absolute -top-0.5 -right-0.5 grid min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] leading-4 font-bold text-accent-foreground">
        {count}
      </span>
    </Button>
  );
}
