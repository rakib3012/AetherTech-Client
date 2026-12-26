import type { Metadata } from "next";

import { CmsPageComponent } from "@/Components/CmsComponents/CmsPageComponent";
import { getPublicPage } from "@/lib/api/server/cms";
import { en } from "@/lib/i18n/en";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublicPage("privacy");
  const title = page?.title || en.cmsPages.defaults.privacy.title;
  const description = en.cmsPages.defaults.privacy.description;
  return {
    title,
    description,
    alternates: { canonical: "/privacy" },
    openGraph: { title, description, url: "/privacy" },
  };
}

export default async function PrivacyPage() {
  const page = await getPublicPage("privacy");
  return (
    <CmsPageComponent
      page={page}
      fallbackTitle={en.cmsPages.defaults.privacy.title}
    />
  );
}
