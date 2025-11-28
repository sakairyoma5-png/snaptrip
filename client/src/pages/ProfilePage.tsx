import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AestheticTagList, type AestheticType } from "@/components/AestheticTag";
import { SpotCard, type Spot } from "@/components/SpotCard";
import { SpotDetailModal } from "@/components/SpotDetailModal";
import { Settings, Heart, MapPin, Camera, Star, ChevronRight } from "lucide-react";

import koreanCafe from "@assets/generated_images/korean_minimalist_café_interior.png";
import moodyCafe from "@assets/generated_images/moody_dark_café_interior.png";
import botanicalCafe from "@assets/generated_images/botanical_bright_café_interior.png";

// todo: remove mock functionality
const mockUser = {
  name: "Yuki",
  avatar: "",
  stats: {
    visited: 24,
    saved: 18,
    photos: 42,
  },
  favoriteAesthetics: ["korean" as const, "minimal" as const, "bright" as const],
};

const savedSpots: Spot[] = [
  { id: "1", name: "カフェ・ブラン", image: koreanCafe, location: "渋谷区神宮前", aesthetics: ["korean", "minimal"], rating: 4.7, instagramScore: 92 },
  { id: "2", name: "ダークルーム", image: moodyCafe, location: "目黒区中目黒", aesthetics: ["moody", "vintage"], rating: 4.5, instagramScore: 88 },
  { id: "3", name: "グリーンハウス", image: botanicalCafe, location: "港区表参道", aesthetics: ["botanical", "bright"], rating: 4.8, instagramScore: 95 },
];

const visitedSpots: Spot[] = [
  { id: "3", name: "グリーンハウス", image: botanicalCafe, location: "港区表参道", aesthetics: ["botanical", "bright"], rating: 4.8, instagramScore: 95 },
];

export function ProfilePage() {
  const [selectedSpot, setSelectedSpot] = useState<Spot | null>(null);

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
            <p className="text-2xl font-bold">{mockUser.stats.visited}</p>
            <p className="text-xs text-muted-foreground">訪問済み</p>
          </Card>
          <Card className="p-3 text-center">
            <div className="flex items-center justify-center gap-1 text-primary mb-1">
              <Heart className="h-4 w-4" />
            </div>
            <p className="text-2xl font-bold">{mockUser.stats.saved}</p>
            <p className="text-xs text-muted-foreground">保存済み</p>
          </Card>
          <Card className="p-3 text-center">
            <div className="flex items-center justify-center gap-1 text-primary mb-1">
              <Camera className="h-4 w-4" />
            </div>
            <p className="text-2xl font-bold">{mockUser.stats.photos}</p>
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
                  spot={spot}
                  onClick={() => setSelectedSpot(spot)}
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
                    spot={spot}
                    onClick={() => setSelectedSpot(spot)}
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
