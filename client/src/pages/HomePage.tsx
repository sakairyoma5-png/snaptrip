import { useState } from "react";
import { HeroSection } from "@/components/HeroSection";
import { RankingSection } from "@/components/RankingSection";
import { SpotGrid } from "@/components/SpotGrid";
import { FilterBar } from "@/components/FilterBar";
import { UploadModal } from "@/components/UploadModal";
import { SpotDetailModal } from "@/components/SpotDetailModal";
import type { Spot } from "@/components/SpotCard";
import type { AestheticType } from "@/components/AestheticTag";

import koreanCafe from "@assets/generated_images/korean_minimalist_café_interior.png";
import moodyCafe from "@assets/generated_images/moody_dark_café_interior.png";
import botanicalCafe from "@assets/generated_images/botanical_bright_café_interior.png";
import pastelCafe from "@assets/generated_images/pastel_pink_trendy_café.png";
import industrialCafe from "@assets/generated_images/industrial_coffee_roastery.png";
import zenCafe from "@assets/generated_images/japanese_zen_style_café.png";

// todo: remove mock functionality
const mockSpots: Spot[] = [
  { id: "1", name: "カフェ・ブラン", nameEn: "Café Blanc", image: koreanCafe, location: "渋谷区神宮前", aesthetics: ["korean", "minimal", "bright"], rating: 4.7, instagramScore: 92, isNew: true },
  { id: "2", name: "ダークルーム", nameEn: "Dark Room", image: moodyCafe, location: "目黒区中目黒", aesthetics: ["moody", "vintage"], rating: 4.5, instagramScore: 88 },
  { id: "3", name: "グリーンハウス", nameEn: "Green House", image: botanicalCafe, location: "港区表参道", aesthetics: ["botanical", "bright"], rating: 4.8, instagramScore: 95 },
  { id: "4", name: "ピンクパレス", nameEn: "Pink Palace", image: pastelCafe, location: "渋谷区原宿", aesthetics: ["pastel", "korean"], rating: 4.6, instagramScore: 90, isNew: true },
  { id: "5", name: "ファクトリー", nameEn: "The Factory", image: industrialCafe, location: "台東区蔵前", aesthetics: ["industrial", "vintage"], rating: 4.4, instagramScore: 85 },
  { id: "6", name: "禅カフェ", nameEn: "Zen Café", image: zenCafe, location: "文京区本郷", aesthetics: ["zen", "minimal"], rating: 4.9, instagramScore: 94 },
];

const mockRanking = [
  { id: "1", name: "カフェ・ブラン", image: koreanCafe, location: "渋谷区神宮前", score: 98, aesthetics: ["korean" as const, "minimal" as const] },
  { id: "3", name: "グリーンハウス", image: botanicalCafe, location: "港区表参道", score: 95, aesthetics: ["botanical" as const, "bright" as const] },
  { id: "6", name: "禅カフェ", image: zenCafe, location: "文京区本郷", score: 94, aesthetics: ["zen" as const, "minimal" as const] },
  { id: "4", name: "ピンクパレス", image: pastelCafe, location: "渋谷区原宿", score: 90, aesthetics: ["pastel" as const, "korean" as const] },
];

const mockNewSpots = [
  { id: "1", name: "カフェ・ブラン", image: koreanCafe, location: "渋谷区神宮前", score: 92, aesthetics: ["korean" as const, "minimal" as const] },
  { id: "4", name: "ピンクパレス", image: pastelCafe, location: "渋谷区原宿", score: 90, aesthetics: ["pastel" as const, "korean" as const] },
];

export function HomePage() {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedSpot, setSelectedSpot] = useState<Spot | null>(null);
  const [filteredSpots, setFilteredSpots] = useState(mockSpots);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState<AestheticType[]>([]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    filterSpots(query, activeFilters);
  };

  const handleFilterChange = (filters: AestheticType[]) => {
    setActiveFilters(filters);
    filterSpots(searchQuery, filters);
  };

  const filterSpots = (query: string, filters: AestheticType[]) => {
    let result = mockSpots;
    
    if (query) {
      const q = query.toLowerCase();
      result = result.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.nameEn?.toLowerCase().includes(q) ||
          s.location.toLowerCase().includes(q)
      );
    }
    
    if (filters.length > 0) {
      result = result.filter((s) =>
        filters.some((f) => s.aesthetics.includes(f))
      );
    }
    
    setFilteredSpots(result);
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
      <HeroSection
        backgroundImage={koreanCafe}
        onUploadClick={() => setUploadOpen(true)}
        onExploreClick={() => {
          document.getElementById("discover")?.scrollIntoView({ behavior: "smooth" });
        }}
      />

      <div className="py-6 space-y-6">
        <RankingSection
          title="今週の映えランキング"
          icon="trending"
          items={mockRanking}
          onItemClick={(item) => {
            const spot = mockSpots.find((s) => s.id === item.id);
            if (spot) setSelectedSpot(spot);
          }}
        />

        <RankingSection
          title="新着スポット"
          icon="sparkles"
          items={mockNewSpots}
          onItemClick={(item) => {
            const spot = mockSpots.find((s) => s.id === item.id);
            if (spot) setSelectedSpot(spot);
          }}
        />
      </div>

      <div id="discover">
        <FilterBar
          onSearch={handleSearch}
          onFilterChange={handleFilterChange}
        />

        <SpotGrid
          spots={filteredSpots}
          onSpotClick={(spot) => setSelectedSpot(spot)}
        />
      </div>

      <UploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onAnalysisComplete={(result) => {
          console.log("Analysis complete:", result);
          handleFilterChange(result.aesthetics as AestheticType[]);
        }}
      />

      <SpotDetailModal
        spot={spotDetail}
        open={!!selectedSpot}
        onClose={() => setSelectedSpot(null)}
      />
    </div>
  );
}
