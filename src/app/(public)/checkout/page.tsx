import type { Metadata } from "next";

import { CheckoutComponent } from "@/Components/CheckoutComponents/CheckoutComponent";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Cash on Delivery anywhere in Bangladesh. No account needed.",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return <CheckoutComponent />;
}
