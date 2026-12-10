import type { ReactNode } from "react";

import { CartExperience } from "@/Components/CartComponents/CartExperience";
import { FooterComponent } from "@/Components/FooterComponents/FooterComponent";
import { NavbarComponent } from "@/Components/HeaderComponents/NavbarComponent";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header>
        <NavbarComponent />
      </header>
      <CartExperience />

      <main className="w-full flex-1">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">{children}</div>
      </main>

      <footer>
        <FooterComponent />
      </footer>
    </div>
  );
}
