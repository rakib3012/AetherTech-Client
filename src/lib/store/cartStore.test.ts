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

  it("replaces a variant in-place while preserving item order", () => {
    useCartStore.getState().add(1, 2);
    useCartStore.getState().add(2, 3);
    useCartStore.getState().add(3, 1);

    useCartStore.getState().replaceVariant(2, 20);

    expect(useCartStore.getState().items).toEqual([
      { variantId: 1, quantity: 2 },
      { variantId: 20, quantity: 3 },
      { variantId: 3, quantity: 1 },
    ]);
  });

  it("merges quantities when switching to a variant already in the cart", () => {
    useCartStore.getState().add(1, 2);
    useCartStore.getState().add(2, 3);
    useCartStore.getState().add(3, 1);

    useCartStore.getState().replaceVariant(1, 3);

    expect(useCartStore.getState().items).toEqual([
      { variantId: 2, quantity: 3 },
      { variantId: 3, quantity: 3 },
    ]);
  });

  it("ignores no-op variant replacements when ids match or source is missing", () => {
    useCartStore.getState().add(1, 2);
    useCartStore.getState().replaceVariant(1, 1);
    useCartStore.getState().replaceVariant(99, 2);

    expect(useCartStore.getState().items).toEqual([{ variantId: 1, quantity: 2 }]);
  });
});
