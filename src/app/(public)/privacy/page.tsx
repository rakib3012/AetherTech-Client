import type { Metadata } from "next";

import { CmsPageComponent } from "@/Components/CmsComponents/CmsPageComponent";
import { getPublicPage } from "@/lib/api/server/cms";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublicPage("privacy");
  const title = page?.title || "Privacy Policy";
  const description =
    "Learn how AetherTech collects and protects your personal information.";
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
      fallbackTitle="Privacy Policy"
    />
  );
}
