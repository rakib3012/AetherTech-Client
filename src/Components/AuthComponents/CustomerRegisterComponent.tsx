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

interface CustomerRegisterComponentProps {
  nextPath?: string;
}

export function CustomerRegisterComponent({ nextPath }: CustomerRegisterComponentProps) {
  return (
    <section className="mx-auto flex w-full max-w-md flex-col justify-center py-14 sm:py-20">
      <Card className="p-2 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-xl">
            <h1>Create your AetherTech account</h1>
          </CardTitle>
          <CardDescription>
            Faster repeat orders and your order history in one place.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-2">
          <CustomerRegisterForm nextPath={nextPath} />
        </CardContent>
        <CardFooter className="justify-center border-t border-border pt-4 text-sm text-muted-foreground">
          <span>Already have an account?&nbsp;</span>
          <Link
            href="/login"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </CardFooter>
      </Card>
    </section>
  );
}
