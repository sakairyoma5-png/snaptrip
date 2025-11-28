import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AestheticTagList, type AestheticType } from "@/components/AestheticTag";
import { SpotCard, type Spot as SpotType } from "@/components/SpotCard";
import { SpotDetailModal } from "@/components/SpotDetailModal";
import { Settings, Heart, MapPin, Camera, Star, ChevronRight } from "lucide-react";
import { getSpotImage } from "@/lib/api";
import type { Spot } from "@shared/schema";

import botanicalCafe from "@assets/generated_images/botanical_bright_café_interior.png";

const DEMO_USER_ID = "demo-user";

const mockUser = {
  name: "Yuki",
  avatar: "",
  favoriteAesthetics: ["korean" as const, "minimal" as const, "bright" as const],
};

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

export function ProfilePage() {
  const [selectedSpot, setSelectedSpot] = useState<SpotType | null>(null);

  const { data: allSpots = [] } = useQuery<Spot[]>({
    queryKey: ["/api/spots"],
  });

  const savedSpots = allSpots.slice(0, 3);
  const visitedSpots = allSpots.slice(0, 1);

  const stats = {
    visited: visitedSpots.length,
    saved: savedSpots.length,
    photos: 42,
  };

  const spotDetail = selectedSpot
    ? {
        ...selectedSpot,
        images: [selectedSpot.image, botanicalCafe],
        address: "東京都" + selectedSpot.location + "3-21-5",
        description: "こだわりの空間で、上質なコーヒーと季節のスイーツをお楽しみください。",
        hours: "10:00 - 20:00（月曜定休）",
        features: ["Wi-Fi", "電源席", "テラス"],
      }
    : null;

  return (
    <div className="pb-20">
      <div className="p-4 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={mockUser.avatar} />
              <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                {mockUser.name[0]}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-xl font-bold">{mockUser.name}</h1>
              <p className="text-sm text-muted-foreground">@yuki_snaptrip</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" data-testid="button-settings">
            <Settings className="h-5 w-5" />
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <Card className="p-3 text-center">
            <div className="flex items-center justify-center gap-1 text-primary mb-1">
              <MapPin className="h-4 w-4" />
            </div>
            <p className="text-2xl font-bold">{stats.visited}</p>
            <p className="text-xs text-muted-foreground">訪問済み</p>
          </Card>
          <Card className="p-3 text-center">
            <div className="flex items-center justify-center gap-1 text-primary mb-1">
              <Heart className="h-4 w-4" />
            </div>
            <p className="text-2xl font-bold">{stats.saved}</p>
            <p className="text-xs text-muted-foreground">保存済み</p>
          </Card>
          <Card className="p-3 text-center">
            <div className="flex items-center justify-center gap-1 text-primary mb-1">
              <Camera className="h-4 w-4" />
            </div>
            <p className="text-2xl font-bold">{stats.photos}</p>
            <p className="text-xs text-muted-foreground">写真</p>
          </Card>
        </div>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold flex items-center gap-2">
              <Star className="h-4 w-4 text-primary" />
              あなたの好みスタイル
            </h2>
            <Button variant="ghost" size="sm" className="text-xs" data-testid="button-edit-preferences">
              編集
              <ChevronRight className="h-3 w-3 ml-1" />
            </Button>
          </div>
          <AestheticTagList tags={mockUser.favoriteAesthetics} />
        </Card>

        <Tabs defaultValue="saved" className="w-full">
          <TabsList className="w-full">
            <TabsTrigger value="saved" className="flex-1" data-testid="tab-saved">
              <Heart className="h-4 w-4 mr-2" />
              保存済み
            </TabsTrigger>
            <TabsTrigger value="visited" className="flex-1" data-testid="tab-visited">
              <MapPin className="h-4 w-4 mr-2" />
              訪問済み
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="saved" className="mt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {savedSpots.map((spot) => (
                <SpotCard
                  key={spot.id}
                  spot={mapSpotToCard(spot)}
                  onClick={() => setSelectedSpot(mapSpotToCard(spot))}
                />
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="visited" className="mt-4">
            {visitedSpots.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {visitedSpots.map((spot) => (
                  <SpotCard
                    key={spot.id}
                    spot={mapSpotToCard(spot)}
                    onClick={() => setSelectedSpot(mapSpotToCard(spot))}
                  />
                ))}
              </div>
            ) : (
              <Card className="p-8 text-center">
                <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">まだ訪問済みのスポットはありません</p>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <SpotDetailModal
        spot={spotDetail}
        open={!!selectedSpot}
        onClose={() => setSelectedSpot(null)}
      />
    </div>
  );
}
