import Link from "next/link";

import { buttonVariants } from "@/Components/ui/button";
import { en } from "@/lib/i18n/en";

export default function RootNotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-xl font-semibold text-foreground">{en.common.notFoundTitle}</h1>
      <p className="text-sm text-muted-foreground">{en.common.notFoundDescription}</p>
      <Link href="/" className={buttonVariants({ variant: "default" })}>
        {en.common.backHome}
      </Link>
    </main>
  );
}
