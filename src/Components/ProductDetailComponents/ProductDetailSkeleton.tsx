import { Skeleton } from "@/Components/ui/skeleton";

export function ProductDetailSkeleton() {
  return (
    <div className="space-y-8 py-5">
      <Skeleton className="h-5 w-48" />
      <div className="grid gap-8 md:grid-cols-2 md:gap-10">
        <Skeleton className="aspect-square w-full rounded-xl" />
        <div className="space-y-5">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-9 w-4/5" />
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
      <Skeleton className="h-28 w-full" />
    </div>
  );
}
