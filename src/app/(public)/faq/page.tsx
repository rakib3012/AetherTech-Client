import type { Metadata } from "next";

import { CmsPageComponent } from "@/Components/CmsComponents/CmsPageComponent";
import { getPublicFaqs, getPublicPage } from "@/lib/api/server/cms";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublicPage("faq");
  const title = page?.title || "Frequently Asked Questions";
  const description =
    "Answers to common questions about ordering, Cash on Delivery, and warranty.";
  return {
    title,
    description,
    alternates: { canonical: "/faq" },
    openGraph: { title, description, url: "/faq" },
  };
}

export default async function FaqPage() {
  const [page, faqs] = await Promise.all([
    getPublicPage("faq"),
    getPublicFaqs(),
  ]);
  return (
    <CmsPageComponent
      page={page}
      fallbackTitle="Frequently Asked Questions"
      faqs={faqs}
    />
  );
}
