import type { Metadata } from "next";

import { CheckoutComponent } from "@/Components/CheckoutComponents/CheckoutComponent";
import { en } from "@/lib/i18n/en";

export const metadata: Metadata = {
  title: en.checkout.title,
  description: en.checkout.subtitle,
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return <CheckoutComponent />;
}
