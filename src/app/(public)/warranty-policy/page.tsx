import type { Metadata } from "next";

import { CmsPageComponent } from "@/Components/CmsComponents/CmsPageComponent";
import { getPublicPage } from "@/lib/api/server/cms";
import { en } from "@/lib/i18n/en";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublicPage("warranty-policy");
  const title = page?.title || en.cmsPages.defaults["warranty-policy"].title;
  const description = en.cmsPages.defaults["warranty-policy"].description;
  return {
    title,
    description,
    alternates: { canonical: "/warranty-policy" },
    openGraph: { title, description, url: "/warranty-policy" },
  };
}

export default async function WarrantyPolicyPage() {
  const page = await getPublicPage("warranty-policy");
  return (
    <CmsPageComponent
      page={page}
      fallbackTitle={en.cmsPages.defaults["warranty-policy"].title}
    />
  );
}
