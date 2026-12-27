import { expect, test, type Page } from "@playwright/test";

const MOCK_API = process.env.PLAYWRIGHT_MOCK_API === "1";

const MOCK_ORDER_NUMBER = "AT-2026-0001";

const MOCK_CART_VALIDATION = {
  items: [
    {
      variant_id: 101,
      product_id: 1,
      product_name: "AetherTech Mechanical Keyboard",
      product_slug: "aethertech-mechanical-keyboard",
      sku: "AT-KB-001",
      options: { Switch: "Red" },
      unit_price: "3500.00",
      regular_unit_price: "4000.00",
      quantity: 1,
      line_total: "3500.00",
      available_stock: 10,
    },
  ],
  subtotal: "4000.00",
  discount: "500.00",
  coupon_code: null,
  coupon_discount: "0.00",
  delivery_charge: "60.00",
  delivery_reason: "zone_rate",
  total: "3560.00",
  free_delivery_threshold: "5000.00",
  qualifying_subtotal: "3500.00",
  amount_to_free_delivery: "1500.00",
};

const MOCK_ORDER_RESPONSE = {
  order_number: MOCK_ORDER_NUMBER,
  status: "Pending",
  subtotal: "4000.00",
  discount: "500.00",
  coupon_code: null,
  coupon_discount: "0.00",
  delivery_charge: "60.00",
  delivery_reason: "zone_rate",
  total: "3560.00",
  items: [
    {
      product_name: "AetherTech Mechanical Keyboard",
      sku: "AT-KB-001",
      options: { Switch: "Red" },
      unit_price: "3500.00",
      quantity: 1,
      line_total: "3500.00",
    },
  ],
  duplicate_warnings: [],
};

async function installMockApiRoutes(page: Page) {
  if (!MOCK_API) return;

  await page.route("**/api/v1/cart/validate", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(MOCK_CART_VALIDATION),
    });
  });

  await page.route("**/api/v1/orders", async (route) => {
    if (route.request().method() === "POST") {
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify(MOCK_ORDER_RESPONSE),
      });
      return;
    }
    await route.continue();
  });

  await page.route("**/api/v1/auth/me", async (route) => {
    await route.fulfill({
      status: 401,
      contentType: "application/json",
      body: JSON.stringify({ detail: "Not authenticated" }),
    });
  });
}

async function fillAndSubmitCodCheckout(page: Page) {
  await expect(page.getByRole("heading", { name: "Checkout" })).toBeVisible();
  await expect(page.getByText("Order summary")).toBeVisible();

  await page.getByLabel("Full name").fill("Rakib Hasan");
  await page.getByLabel("Phone number").fill("01712345678");
  await page.locator("#checkout-district").click();
  await page.getByRole("option", { name: "Dhaka", exact: true }).click();
  await page.locator("#checkout-thana").click();
  await page.getByRole("option", { name: "Dhanmondi", exact: true }).click();
  await page
    .getByLabel("Full address")
    .fill("House 12, Road 4, Dhanmondi, Dhaka");

  const placeOrderButton = page.getByRole("button", { name: "Place order" });
  await expect(placeOrderButton).toBeEnabled();
  await placeOrderButton.click();

  await expect(page).toHaveURL(/\/checkout\/success\/.+/);
  await expect(page.getByText("Order placed")).toBeVisible();
  await expect(page.getByText("Payment method: Cash on Delivery")).toBeVisible();
}

test.describe("COD checkout smoke", () => {
  test("storefront home -> shop -> product detail -> cart drawer -> COD checkout", async ({
    page,
    isMobile,
  }) => {
    await installMockApiRoutes(page);

    await page.goto("/");
    await expect(page.locator("h1").first()).toBeVisible();

    await page.goto("/shop");
    const firstProductLink = page.locator('a[href^="/products/"]').first();
    await expect(firstProductLink).toBeVisible();
    await firstProductLink.click();

    await expect(page).toHaveURL(/\/products\/.+/);
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page.getByLabel("Variant")).toBeVisible();
    await expect(page.getByLabel("Delivery area")).toBeVisible();

    const addButton = isMobile
      ? page.getByRole("button", { name: "Order now" })
      : page.getByRole("button", { name: "Add to cart" });
    await expect(addButton).toBeVisible();
    await expect(addButton).toBeEnabled();

    if (isMobile) {
      const box = await addButton.boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    }

    await addButton.click();

    const cartDialog = page.getByRole("dialog", { name: "Your cart" });
    if (!isMobile) {
      await expect(cartDialog).toBeHidden();
      await page.locator("#header-cart-button").click();
    }
    await expect(cartDialog).toBeVisible();

    await cartDialog
      .getByRole("link", { name: "Proceed to checkout" })
      .click();
    await expect(page).toHaveURL(/\/checkout$/);

    await fillAndSubmitCodCheckout(page);
    if (MOCK_API) {
      await expect(page.getByText(MOCK_ORDER_NUMBER)).toBeVisible();
    }
  });

  test("guest completes /checkout COD flow and lands on order success", async ({
    page,
  }) => {
    await installMockApiRoutes(page);

    await page.addInitScript(() => {
      window.localStorage.setItem(
        "aethertech-cart",
        JSON.stringify({
          state: { items: [{ variantId: 101, quantity: 1 }] },
          version: 1,
        }),
      );
    });

    await page.goto("/checkout");
    await fillAndSubmitCodCheckout(page);
    if (MOCK_API) {
      await expect(page.getByText(MOCK_ORDER_NUMBER)).toBeVisible();
    }
  });
});
