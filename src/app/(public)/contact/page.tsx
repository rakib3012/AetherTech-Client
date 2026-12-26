import type { Metadata } from "next";

import { CmsPageComponent } from "@/Components/CmsComponents/CmsPageComponent";
import { ContactFormComponent } from "@/Components/CmsComponents/ContactFormComponent";
import { getPublicPage } from "@/lib/api/server/cms";
import { en } from "@/lib/i18n/en";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublicPage("contact");
  const title = page?.title || en.cmsPages.defaults.contact.title;
  const description = en.cmsPages.defaults.contact.description;
  return {
    title,
    description,
    alternates: { canonical: "/contact" },
    openGraph: { title, description, url: "/contact" },
  };
}

export default async function ContactPage() {
  const page = await getPublicPage("contact");
  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-12">
      <CmsPageComponent
        page={page}
        fallbackTitle={en.cmsPages.defaults.contact.title}
      />
      <ContactFormComponent />
    </div>
  );
}
