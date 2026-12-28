import type { Metadata } from "next";

import { CmsPageComponent } from "@/Components/CmsComponents/CmsPageComponent";
import { getPublicPage } from "@/lib/api/server/cms";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublicPage("terms");
  const title = page?.title || "Terms & Conditions";
  const description = "Read the AetherTech terms and conditions of service.";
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
      fallbackTitle="Terms & Conditions"
    />
  );
}
