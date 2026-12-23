import { beforeEach, describe, expect, it } from "vitest";

import { useCartStore } from "@/lib/store/cartStore";

describe("guest cart store", () => {
  beforeEach(() => {
    useCartStore.setState({
      items: [],
      isOpen: false,
      hydrated: false,
    });
  });

  it("merges quantities for the same variant without storing prices", () => {
    useCartStore.getState().add(7, 2);
    useCartStore.getState().add(7);
    useCartStore.getState().add(8);

    expect(useCartStore.getState().items).toEqual([
      { variantId: 7, quantity: 3 },
      { variantId: 8, quantity: 1 },
    ]);
  });

  it("updates and removes cart quantities and controls the drawer independently", () => {
    useCartStore.getState().add(7, 2);
    useCartStore.getState().setQuantity(7, 4);
    useCartStore.getState().open();

    expect(useCartStore.getState()).toMatchObject({
      items: [{ variantId: 7, quantity: 4 }],
      isOpen: true,
    });

    useCartStore.getState().setQuantity(7, 0);
    useCartStore.getState().close();
    expect(useCartStore.getState()).toMatchObject({ items: [], isOpen: false });
  });

  it("clears every item after an order is placed", () => {
    useCartStore.getState().add(7, 2);
    useCartStore.getState().add(8);
    useCartStore.getState().clear();

    expect(useCartStore.getState().items).toEqual([]);
  });
});
