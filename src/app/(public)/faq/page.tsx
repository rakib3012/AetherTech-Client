import type { Metadata } from "next";

import { CmsPageComponent } from "@/Components/CmsComponents/CmsPageComponent";
import { getPublicFaqs, getPublicPage } from "@/lib/api/server/cms";
import { en } from "@/lib/i18n/en";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublicPage("faq");
  const title = page?.title || en.cmsPages.defaults.faq.title;
  const description = en.cmsPages.defaults.faq.description;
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
      fallbackTitle={en.cmsPages.defaults.faq.title}
      faqs={faqs}
    />
  );
}
