import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { FilterBar } from "@/components/FilterBar";
import { SpotGrid } from "@/components/SpotGrid";
import { SpotDetailModal } from "@/components/SpotDetailModal";
import type { Spot as SpotType } from "@/components/SpotCard";
import type { AestheticType } from "@/components/AestheticTag";
import { getSpotImage } from "@/lib/api";
import type { Spot } from "@shared/schema";

import botanicalCafe from "@assets/generated_images/botanical_bright_café_interior.png";

function mapSpotToCard(spot: Spot): SpotType {
  return {
    id: spot.id,
    name: spot.name,
    nameEn: spot.nameEn || undefined,
    image: getSpotImage(spot),
    location: spot.location,
    aesthetics: (spot.aesthetics || []) as AestheticType[],
    rating: spot.rating || 0,
    instagramScore: spot.instagramScore || 0,
    isNew: spot.isNew || false,
  };
}

export function DiscoverPage() {
  const [selectedSpot, setSelectedSpot] = useState<SpotType | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState<AestheticType[]>([]);

  const { data: allSpots = [], isLoading } = useQuery<Spot[]>({
    queryKey: ["/api/spots"],
  });

  const filteredSpots = allSpots.filter((spot) => {
    let matches = true;
    
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      matches = matches && (
        spot.name.toLowerCase().includes(q) ||
        (spot.nameEn?.toLowerCase().includes(q) || false) ||
        spot.location.toLowerCase().includes(q)
      );
    }
    
    if (activeFilters.length > 0) {
      matches = matches && (spot.aesthetics || []).some((a) => activeFilters.includes(a as AestheticType));
    }
    
    return matches;
  });

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleFilterChange = (filters: AestheticType[]) => {
    setActiveFilters(filters);
  };

  const spotDetail = selectedSpot
    ? {
        ...selectedSpot,
        images: [selectedSpot.image, botanicalCafe],
        address: "東京都" + selectedSpot.location + "3-21-5",
        description:
          "こだわりの空間で、上質なコーヒーと季節のスイーツをお楽しみください。自然光が差し込む開放的な空間で、フォトジェニックなひとときを。",
        hours: "10:00 - 20:00（月曜定休）",
        features: ["Wi-Fi", "電源席", "テラス", "ペット可"],
      }
    : null;

  return (
    <div className="pb-20">
      <FilterBar
        onSearch={handleSearch}
        onFilterChange={handleFilterChange}
      />
      
      <SpotGrid
        spots={filteredSpots.map(mapSpotToCard)}
        loading={isLoading}
        onSpotClick={(spot) => setSelectedSpot(spot)}
      />

      <SpotDetailModal
        spot={spotDetail}
        open={!!selectedSpot}
        onClose={() => setSelectedSpot(null)}
      />
    </div>
  );
}
