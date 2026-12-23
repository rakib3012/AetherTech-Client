import type { Metadata } from "next";

import { CheckoutSuccess } from "@/Components/CheckoutComponents/CheckoutSuccess";
import { en } from "@/lib/i18n/en";

type CheckoutSuccessPageProps = {
  params: Promise<{ orderNumber: string }>;
};

export const metadata: Metadata = {
  title: en.checkout.success.metaTitle,
  robots: { index: false, follow: false },
};

export default async function CheckoutSuccessPage({ params }: CheckoutSuccessPageProps) {
  const { orderNumber } = await params;
  return <CheckoutSuccess orderNumber={decodeURIComponent(orderNumber)} />;
}
