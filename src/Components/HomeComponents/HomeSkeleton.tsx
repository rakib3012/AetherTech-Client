import { Skeleton } from "@/Components/ui/skeleton";

export function HomeSkeleton() {
  return (
    <div className="space-y-10 py-6 sm:py-10" aria-hidden="true">
      <Skeleton className="h-56 w-full rounded-2xl sm:h-72" />
      <div className="space-y-4">
        <Skeleton className="h-7 w-48" />
        <div className="flex gap-3 overflow-hidden">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-11 w-28 shrink-0 rounded-full" />
          ))}
        </div>
      </div>
      {Array.from({ length: 2 }, (_, section) => (
        <div key={section} className="space-y-4">
          <Skeleton className="h-7 w-52" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Array.from({ length: 4 }, (_, card) => (
              <Skeleton key={card} className="aspect-[3/4] rounded-xl" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
