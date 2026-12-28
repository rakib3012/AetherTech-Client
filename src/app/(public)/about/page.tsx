import type { Metadata } from "next";

import { CmsPageComponent } from "@/Components/CmsComponents/CmsPageComponent";
import { getPublicPage } from "@/lib/api/server/cms";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublicPage("about");
  const title = page?.title || "About AetherTech";
  const description = "Learn about AetherTech, Bangladesh's trusted electronics and tech store.";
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
      fallbackTitle="About AetherTech"
    />
  );
}
