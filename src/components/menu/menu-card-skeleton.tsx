import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function MenuCardSkeleton() {
  return (
    <Card className="overflow-hidden h-full flex flex-col">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="p-5 flex-1 flex flex-col gap-3">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <div className="mt-auto pt-4 space-y-2 border-t border-border">
          <Skeleton className="h-3.5 w-1/2" />
          <Skeleton className="h-3.5 w-2/5" />
          <Skeleton className="h-10 w-full mt-2" />
        </div>
      </div>
    </Card>
  );
}
