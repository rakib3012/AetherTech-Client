import Link from "next/link";

import { CustomerRegisterForm } from "@/Components/AuthComponents/CustomerRegisterForm";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/Components/ui/card";
import { en } from "@/lib/i18n/en";

interface CustomerRegisterComponentProps {
  nextPath?: string;
}

export function CustomerRegisterComponent({ nextPath }: CustomerRegisterComponentProps) {
  return (
    <section className="mx-auto flex w-full max-w-md flex-col justify-center py-14 sm:py-20">
      <Card className="p-2 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-xl">
            <h1>{en.customerAuth.registerTitle}</h1>
          </CardTitle>
          <CardDescription>{en.customerAuth.registerSubtitle}</CardDescription>
        </CardHeader>
        <CardContent className="pt-2">
          <CustomerRegisterForm nextPath={nextPath} />
        </CardContent>
        <CardFooter className="justify-center border-t border-border pt-4 text-sm text-muted-foreground">
          <span>{en.customerAuth.haveAccountPrompt}&nbsp;</span>
          <Link
            href="/login"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            {en.customerAuth.signInLink}
          </Link>
        </CardFooter>
      </Card>
    </section>
  );
}
