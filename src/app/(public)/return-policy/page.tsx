import type { Metadata } from "next";

import { CmsPageComponent } from "@/Components/CmsComponents/CmsPageComponent";
import { getPublicPage } from "@/lib/api/server/cms";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublicPage("return-policy");
  const title = page?.title || "Return Policy";
  const description = "Read the AetherTech return and replacement policy.";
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
      fallbackTitle="Return Policy"
    />
  );
}
