import { Skeleton } from "@/components/ui/Skeleton";

const ROW_COUNT = 8;

export function EventsTableSkeleton() {
  return (
    <div className="space-y-3" aria-hidden>
      <div className="flex gap-3 border-b border-zinc-200 pb-3">
        {Array.from({ length: 7 }).map((_, index) => (
          <Skeleton key={index} className="h-4 flex-1" />
        ))}
      </div>
      {Array.from({ length: ROW_COUNT }).map((_, rowIndex) => (
        <div key={rowIndex} className="flex gap-3 py-2">
          {Array.from({ length: 7 }).map((_, colIndex) => (
            <Skeleton key={colIndex} className="h-4 flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
}
