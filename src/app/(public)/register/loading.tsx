import { Card, CardContent, CardFooter, CardHeader } from "@/Components/ui/card";
import { Skeleton } from "@/Components/ui/skeleton";

export default function CustomerRegisterLoading() {
  return (
    <section className="mx-auto flex w-full max-w-md flex-col justify-center py-12">
      <Card className="p-2">
        <CardHeader>
          <Skeleton className="h-6 w-52" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </CardContent>
        <CardFooter className="justify-center border-t border-border pt-4">
          <Skeleton className="h-4 w-44" />
        </CardFooter>
      </Card>
    </section>
  );
}
