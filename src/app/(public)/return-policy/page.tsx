import type { Metadata } from "next";

import { CmsPageComponent } from "@/Components/CmsComponents/CmsPageComponent";
import { getPublicPage } from "@/lib/api/server/cms";
import { en } from "@/lib/i18n/en";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublicPage("return-policy");
  const title = page?.title || en.cmsPages.defaults["return-policy"].title;
  const description = en.cmsPages.defaults["return-policy"].description;
  return {
    title,
    description,
    alternates: { canonical: "/return-policy" },
    openGraph: { title, description, url: "/return-policy" },
  };
}

export default async function ReturnPolicyPage() {
  const page = await getPublicPage("return-policy");
  return (
    <CmsPageComponent
      page={page}
      fallbackTitle={en.cmsPages.defaults["return-policy"].title}
    />
  );
}
