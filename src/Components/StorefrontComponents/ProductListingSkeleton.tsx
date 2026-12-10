import { Skeleton } from "@/Components/ui/skeleton";

export function ProductListingSkeleton() {
  return (
    <div className="space-y-6 py-6 sm:py-8" aria-hidden="true">
      <Skeleton className="h-4 w-40" />
      <div className="space-y-2">
        <Skeleton className="h-9 w-72 max-w-full" />
        <Skeleton className="h-5 w-full max-w-2xl" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(220px,280px)_minmax(0,1fr)]">
        <Skeleton className="h-[34rem] rounded-xl" />
        <div className="space-y-4">
          <Skeleton className="h-5 w-28" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {Array.from({ length: 8 }, (_, index) => (
              <Skeleton key={index} className="aspect-[3/4] rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
