import type { Metadata } from "next";

import { CmsPageComponent } from "@/Components/CmsComponents/CmsPageComponent";
import { getPublicPage } from "@/lib/api/server/cms";
import { en } from "@/lib/i18n/en";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublicPage("about");
  const title = page?.title || en.cmsPages.defaults.about.title;
  const description = en.cmsPages.defaults.about.description;
  return {
    title,
    description,
    alternates: { canonical: "/about" },
    openGraph: { title, description, url: "/about" },
  };
}

export default async function AboutPage() {
  const page = await getPublicPage("about");
  return (
    <CmsPageComponent
      page={page}
      fallbackTitle={en.cmsPages.defaults.about.title}
    />
  );
}
