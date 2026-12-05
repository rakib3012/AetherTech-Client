import { Card, CardContent, CardHeader } from "@/Components/ui/card";
import { Skeleton } from "@/Components/ui/skeleton";

export default function AdminLoginLoading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/30 px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-2">
          <Skeleton className="h-11 w-11 rounded-xl" />
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-3 w-52" />
        </div>
        <Card className="p-2">
          <CardHeader>
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-3 w-48" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
