import type { Metadata } from "next";

import { CmsPageComponent } from "@/Components/CmsComponents/CmsPageComponent";
import { getPublicPage } from "@/lib/api/server/cms";
import { en } from "@/lib/i18n/en";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublicPage("terms");
  const title = page?.title || en.cmsPages.defaults.terms.title;
  const description = en.cmsPages.defaults.terms.description;
  return {
    title,
    description,
    alternates: { canonical: "/terms" },
    openGraph: { title, description, url: "/terms" },
  };
}

export default async function TermsPage() {
  const page = await getPublicPage("terms");
  return (
    <CmsPageComponent
      page={page}
      fallbackTitle={en.cmsPages.defaults.terms.title}
    />
  );
}
