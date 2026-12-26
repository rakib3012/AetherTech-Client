import { Skeleton } from "@/Components/ui/skeleton";

export function CmsPageSkeleton() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 py-8">
      <Skeleton className="h-9 w-64" />
      <div className="space-y-3">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-4/5" />
      </div>
      <Skeleton className="h-40 w-full rounded-xl" />
    </div>
  );
}
