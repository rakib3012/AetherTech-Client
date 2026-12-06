import type { Metadata } from "next";

import { HomeComponent } from "@/Components/HomeComponents/HomeComponent";
import { en } from "@/lib/i18n/en";

export const metadata: Metadata = {
  title: {
    absolute: `${en.brand.name} — ${en.brand.tagline}`,
  },
  description: en.brand.tagline,
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  return <HomeComponent />;
}
