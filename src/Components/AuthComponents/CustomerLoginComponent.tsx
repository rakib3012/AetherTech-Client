import Link from "next/link";

import { CustomerLoginForm } from "@/Components/AuthComponents/CustomerLoginForm";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/Components/ui/card";
import { en } from "@/lib/i18n/en";

interface CustomerLoginComponentProps {
  nextPath?: string;
}

export function CustomerLoginComponent({ nextPath }: CustomerLoginComponentProps) {
  return (
    <section className="mx-auto flex w-full max-w-md flex-col justify-center py-14 sm:py-20">
      <Card className="p-2 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-xl">
            <h1>{en.customerAuth.loginTitle}</h1>
          </CardTitle>
          <CardDescription>{en.customerAuth.loginSubtitle}</CardDescription>
        </CardHeader>
        <CardContent className="pt-2">
          <CustomerLoginForm nextPath={nextPath} />
        </CardContent>
        <CardFooter className="justify-center border-t border-border pt-4 text-sm text-muted-foreground">
          <span>{en.customerAuth.noAccountPrompt}&nbsp;</span>
          <Link
            href="/register"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            {en.customerAuth.createAccountLink}
          </Link>
        </CardFooter>
      </Card>
    </section>
  );
}
