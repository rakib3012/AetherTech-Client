"use client";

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
      variant="outline"
      className="min-h-11 gap-2"
      aria-label={`${en.nav.cart}: ${en.cart.itemCount(count)}`}
      onClick={open}
    >
      {en.nav.cart}
      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold">
        {count}
      </span>
    </Button>
  );
}
