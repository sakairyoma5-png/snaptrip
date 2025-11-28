import { SpotCard, type Spot } from "./SpotCard";
import { Skeleton } from "@/components/ui/skeleton";

interface SpotGridProps {
  spots: Spot[];
  loading?: boolean;
  onSpotClick?: (spot: Spot) => void;
}

export function SpotGrid({ spots, loading = false, onSpotClick }: SpotGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="aspect-[4/3] rounded-lg" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-4">
      {spots.map((spot) => (
        <SpotCard key={spot.id} spot={spot} onClick={() => onSpotClick?.(spot)} />
      ))}
    </div>
  );
}
