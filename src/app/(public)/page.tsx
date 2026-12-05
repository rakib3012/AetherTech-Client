import type { Metadata } from "next";

import { HomeComponent } from "@/Components/HomeComponents/HomeComponent";
import { en } from "@/lib/i18n/en";

export const metadata: Metadata = {
  title: en.brand.name,
  description: en.brand.tagline,
};

export default function HomePage() {
  return <HomeComponent />;
}
