import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SpotMap, SpotListWithDistance, useUserLocation, LocationButton } from "@/components/SpotMap";
import { SpotDetailModal } from "@/components/SpotDetailModal";
import { MenuDetailModal } from "@/components/MenuDetailModal";
import type { Spot, Menu } from "@shared/schema";
import type { AestheticType } from "@/components/AestheticTag";
import { getSpotImage } from "@/lib/api";
import { Map, List, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

import koreanCafe from "@assets/generated_images/korean_minimalist_café_interior.png";

interface SpotCardType {
  id: string;
  name: string;
  nameEn?: string;
  image: string;
  location: string;
  aesthetics: AestheticType[];
  rating: number;
  instagramScore: number;
  isNew: boolean;
}

function mapSpotToCard(spot: Spot): SpotCardType {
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

export function MapPage() {
  const [selectedSpot, setSelectedSpot] = useState<Spot | null>(null);
  const [selectedMenu, setSelectedMenu] = useState<Menu | null>(null);
  const [activeTab, setActiveTab] = useState<"map" | "list">("map");
  const { location: userLocation, loading: locationLoading, error: locationError, requestLocation } = useUserLocation();

  const { data: spots = [], isLoading } = useQuery<Spot[]>({
    queryKey: ["/api/spots"],
  });

  const { data: allMenus = [] } = useQuery<Menu[]>({
    queryKey: ["/api/menus"],
  });

  const handleSpotClick = (spot: Spot) => {
    setSelectedSpot(spot);
  };

  const getSpotById = (spotId: string): Spot | null => {
    return spots.find(s => s.id === spotId) || null;
  };

  const getMenusForSpot = (spotId: string): Menu[] => {
    return allMenus.filter(m => m.spotId === spotId);
  };

  const handleMenuFromSpot = (menu: Menu) => {
    setSelectedSpot(null);
    setTimeout(() => {
      setSelectedMenu(menu);
    }, 100);
  };

  const handleSpotFromMenu = (spot: Spot) => {
    setSelectedMenu(null);
    setTimeout(() => {
      setSelectedSpot(spot);
    }, 100);
  };

  const spotDetail = selectedSpot ? {
    id: selectedSpot.id,
    name: selectedSpot.name,
    nameEn: selectedSpot.nameEn || undefined,
    images: [getSpotImage(selectedSpot), koreanCafe],
    location: selectedSpot.location,
    address: selectedSpot.address || "東京都" + selectedSpot.location,
    latitude: selectedSpot.latitude,
    longitude: selectedSpot.longitude,
    aesthetics: (selectedSpot.aesthetics || []) as AestheticType[],
    rating: selectedSpot.rating || 0,
    instagramScore: selectedSpot.instagramScore || 0,
    description: selectedSpot.description || "こだわりの空間で、上質なコーヒーと季節のスイーツをお楽しみください。",
    hours: selectedSpot.hours || "10:00 - 20:00",
    features: selectedSpot.features || ["Wi-Fi", "電源席"],
  } : null;

  return (
    <div className="h-[calc(100vh-8rem-4rem)] flex flex-col">
      <div className="p-4 space-y-3 border-b">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold">マップで探す</h1>
          <LocationButton 
            onLocationReceived={requestLocation}
            loading={locationLoading}
            hasLocation={!!userLocation}
          />
        </div>
        
        {locationError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{locationError}</AlertDescription>
          </Alert>
        )}

        {userLocation && (
          <p className="text-sm text-muted-foreground">
            現在地から近い順でスポットを表示しています
          </p>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "map" | "list")} className="flex-1 flex flex-col">
        <div className="px-4 pt-2">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="map" data-testid="tab-map">
              <Map className="h-4 w-4 mr-2" />
              マップ
            </TabsTrigger>
            <TabsTrigger value="list" data-testid="tab-list">
              <List className="h-4 w-4 mr-2" />
              リスト
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="map" className="flex-1 p-4 m-0">
          {isLoading ? (
            <div className="h-full flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : (
            <SpotMap 
              spots={spots} 
              onSpotClick={handleSpotClick}
              userLocation={userLocation}
            />
          )}
        </TabsContent>

        <TabsContent value="list" className="flex-1 overflow-auto p-4 m-0">
          {isLoading ? (
            <div className="h-full flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : (
            <SpotListWithDistance 
              spots={spots}
              userLocation={userLocation}
              onSpotClick={handleSpotClick}
            />
          )}
        </TabsContent>
      </Tabs>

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
