import { Card, CardContent, CardFooter, CardHeader } from "@/Components/ui/card";
import { Skeleton } from "@/Components/ui/skeleton";

export default function CustomerLoginLoading() {
  return (
    <section className="mx-auto flex w-full max-w-md flex-col justify-center py-14 sm:py-20">
      <Card className="p-2">
        <CardHeader className="pb-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent className="space-y-4 pt-2">
          <div className="space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-10 w-full" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-full" />
          </div>
          <Skeleton className="h-10 w-full" />
        </CardContent>
        <CardFooter className="justify-center border-t border-border pt-4">
          <Skeleton className="h-4 w-48" />
        </CardFooter>
      </Card>
    </section>
  );
}
