import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { HeroSection } from "@/components/HeroSection";
import { RankingSection } from "@/components/RankingSection";
import { MenuRankingSection } from "@/components/MenuRankingSection";
import { SpotGrid } from "@/components/SpotGrid";
import { FilterBar } from "@/components/FilterBar";
import { UploadModal } from "@/components/UploadModal";
import { SpotDetailModal } from "@/components/SpotDetailModal";
import { MenuDetailModal } from "@/components/MenuDetailModal";
import type { Spot as SpotType } from "@/components/SpotCard";
import type { AestheticType } from "@/components/AestheticTag";
import { api, getSpotImage, getMenuImage } from "@/lib/api";
import type { Spot, Menu } from "@shared/schema";

import koreanCafe from "@assets/generated_images/korean_minimalist_café_interior.png";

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

function mapSpotToRanking(spot: Spot) {
  return {
    id: spot.id,
    name: spot.name,
    image: getSpotImage(spot),
    location: spot.location,
    score: spot.instagramScore || 0,
    aesthetics: (spot.aesthetics?.slice(0, 2) || []) as AestheticType[],
  };
}

export function HomePage() {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedSpot, setSelectedSpot] = useState<SpotType | null>(null);
  const [selectedMenu, setSelectedMenu] = useState<Menu | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState<AestheticType[]>([]);

  const { data: allSpots = [], isLoading: spotsLoading } = useQuery<Spot[]>({
    queryKey: ["/api/spots"],
  });

  const { data: trendingSpots = [] } = useQuery<Spot[]>({
    queryKey: ["/api/spots", { trending: true }],
    queryFn: () => api.spots.getTrending(),
  });

  const { data: newSpots = [] } = useQuery<Spot[]>({
    queryKey: ["/api/spots", { new: true }],
    queryFn: () => api.spots.getNew(),
  });

  const { data: trendingMenus = [] } = useQuery({
    queryKey: ["/api/ranking/menus"],
    queryFn: () => api.ranking.getMenus(),
  });

  const { data: newMenus = [] } = useQuery({
    queryKey: ["/api/menus", { new: true }],
    queryFn: () => api.menus.getNew(),
  });

  const { data: allMenus = [] } = useQuery<Menu[]>({
    queryKey: ["/api/menus"],
    queryFn: () => api.menus.getAll(),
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

  const filteredMenus = allMenus.filter((menu) => {
    if (!searchQuery) return false;
    const q = searchQuery.toLowerCase();
    return (
      menu.name.toLowerCase().includes(q) ||
      (menu.description?.toLowerCase().includes(q) || false) ||
      menu.category.toLowerCase().includes(q)
    );
  });

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleFilterChange = (filters: AestheticType[]) => {
    setActiveFilters(filters);
  };

  const getFullSpotData = () => {
    if (!selectedSpot) return null;
    const fullSpot = allSpots.find(s => s.id === selectedSpot.id);
    return {
      ...selectedSpot,
      images: [selectedSpot.image, koreanCafe],
      address: fullSpot?.address || "東京都" + selectedSpot.location + "3-21-5",
      latitude: fullSpot?.latitude,
      longitude: fullSpot?.longitude,
      description: fullSpot?.description || 
        "こだわりの空間で、上質なコーヒーと季節のスイーツをお楽しみください。自然光が差し込む開放的な空間で、フォトジェニックなひとときを。",
      hours: fullSpot?.hours || "10:00 - 20:00（月曜定休）",
      features: fullSpot?.features || ["Wi-Fi", "電源席", "テラス", "ペット可"],
    };
  };
  
  const spotDetail = getFullSpotData();

  const menuItems = trendingMenus.map((menu) => ({
    id: menu.id,
    name: menu.name,
    cafeName: menu.cafeName || "Unknown",
    image: getMenuImage(menu.imageUrl),
    price: menu.price,
    category: menu.category as "drink" | "dessert" | "food",
    isNew: menu.isNew || false,
    isTrending: menu.isTrending || false,
  }));

  const getSpotNameById = (spotId: string) => {
    const spot = allSpots.find(s => s.id === spotId);
    return spot?.name || "";
  };

  const getSpotById = (spotId: string): Spot | null => {
    return allSpots.find(s => s.id === spotId) || null;
  };

  const getMenusForSpot = (spotId: string): Menu[] => {
    return allMenus.filter(m => m.spotId === spotId);
  };

  const handleMenuClick = (menuId: string) => {
    const menu = allMenus.find(m => m.id === menuId);
    if (menu) {
      setSelectedSpot(null);
      setSelectedMenu(menu);
    }
  };

  const handleSpotFromMenu = (spot: Spot) => {
    setSelectedMenu(null);
    setTimeout(() => {
      setSelectedSpot(mapSpotToCard(spot));
    }, 100);
  };

  const handleMenuFromSpot = (menu: Menu) => {
    setSelectedSpot(null);
    setTimeout(() => {
      setSelectedMenu(menu);
    }, 100);
  };

  const newMenuItems = newMenus.map((menu) => ({
    id: menu.id,
    name: menu.name,
    cafeName: getSpotNameById(menu.spotId),
    image: getMenuImage(menu.imageUrl),
    price: menu.price,
    category: menu.category as "drink" | "dessert" | "food",
    isNew: true,
    isTrending: menu.isTrending || false,
  }));

  const searchedMenuItems = filteredMenus.map((menu) => ({
    id: menu.id,
    name: menu.name,
    cafeName: getSpotNameById(menu.spotId),
    image: getMenuImage(menu.imageUrl),
    price: menu.price,
    category: menu.category as "drink" | "dessert" | "food",
    isNew: menu.isNew || false,
    isTrending: menu.isTrending || false,
  }));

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
          title="今週のランキング"
          icon="trending"
          items={trendingSpots.map(mapSpotToRanking)}
          onItemClick={(item) => {
            const spot = allSpots.find((s) => s.id === item.id);
            if (spot) setSelectedSpot(mapSpotToCard(spot));
          }}
        />

        <RankingSection
          title="新着スポット"
          icon="sparkles"
          items={newSpots.map(mapSpotToRanking)}
          onItemClick={(item) => {
            const spot = allSpots.find((s) => s.id === item.id);
            if (spot) setSelectedSpot(mapSpotToCard(spot));
          }}
        />

        <MenuRankingSection
          title="新着メニュー"
          items={newMenuItems}
          onItemClick={(item) => handleMenuClick(item.id)}
        />

        <MenuRankingSection
          title="人気メニューランキング"
          items={menuItems}
          onItemClick={(item) => handleMenuClick(item.id)}
        />
      </div>

      <div id="discover">
        <FilterBar
          onSearch={handleSearch}
          onFilterChange={handleFilterChange}
        />

        {searchQuery && searchedMenuItems.length > 0 && (
          <div className="px-4 mb-6">
            <MenuRankingSection
              title={`メニュー検索結果 (${searchedMenuItems.length}件)`}
              items={searchedMenuItems}
              onItemClick={(item) => handleMenuClick(item.id)}
            />
          </div>
        )}

        {searchQuery && (
          <div className="px-4 mb-2">
            <h3 className="text-lg font-semibold text-foreground">
              スポット検索結果 ({filteredSpots.length}件)
            </h3>
          </div>
        )}

        {filteredSpots.length > 0 ? (
          <SpotGrid
            spots={filteredSpots.map(mapSpotToCard)}
            loading={spotsLoading}
            onSpotClick={(spot) => setSelectedSpot(spot)}
          />
        ) : searchQuery ? (
          <div className="px-4 py-8 text-center text-muted-foreground">
            <p>該当するスポットが見つかりませんでした</p>
          </div>
        ) : (
          <SpotGrid
            spots={filteredSpots.map(mapSpotToCard)}
            loading={spotsLoading}
            onSpotClick={(spot) => setSelectedSpot(spot)}
          />
        )}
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
        menus={selectedSpot ? getMenusForSpot(selectedSpot.id) : []}
        open={!!selectedSpot}
        onClose={() => setSelectedSpot(null)}
        onMenuClick={handleMenuFromSpot}
      />

      <MenuDetailModal
        menu={selectedMenu}
        spot={selectedMenu ? getSpotById(selectedMenu.spotId) : null}
        open={!!selectedMenu}
        onClose={() => setSelectedMenu(null)}
        onSpotClick={handleSpotFromMenu}
      />
    </div>
  );
}
