import type { Metadata } from "next";

import { CheckoutComponent } from "@/Components/CheckoutComponents/CheckoutComponent";
import { getPublicSettings } from "@/lib/api/server/settings";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Cash on Delivery anywhere in Bangladesh. No account needed.",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const publicSettings = await getPublicSettings();
  return (
    <CheckoutComponent
      incompleteOrderThrottleSeconds={
        publicSettings?.incomplete_order_throttle_seconds
      }
    />
  );
}
