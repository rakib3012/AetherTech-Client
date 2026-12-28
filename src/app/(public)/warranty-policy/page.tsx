import type { Metadata } from "next";

import { CmsPageComponent } from "@/Components/CmsComponents/CmsPageComponent";
import { getPublicPage } from "@/lib/api/server/cms";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublicPage("warranty-policy");
  const title = page?.title || "Warranty Policy";
  const description =
    "Read the AetherTech product warranty coverage and claim guidelines.";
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
      fallbackTitle="Warranty Policy"
    />
  );
}
