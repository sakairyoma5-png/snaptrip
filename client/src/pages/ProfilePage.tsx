import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { AestheticType } from "@/components/AestheticTag";
import { SpotCard, type Spot as SpotType } from "@/components/SpotCard";
import { SpotDetailModal } from "@/components/SpotDetailModal";
import { Settings, Heart, MapPin, Camera, Star, ChevronRight, User, LogIn } from "lucide-react";
import { getSpotImage } from "@/lib/api";
import type { Spot } from "@shared/schema";

import botanicalCafe from "@assets/generated_images/botanical_bright_café_interior.png";

interface UserData {
  id: string;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
}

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
  const [, setLocation] = useLocation();
  const [selectedSpot, setSelectedSpot] = useState<SpotType | null>(null);
  const [user, setUser] = useState<UserData | null>(() => {
    const userData = localStorage.getItem("userData");
    const token = localStorage.getItem("userToken");
    if (userData && token) {
      try {
        return JSON.parse(userData);
      } catch {
        return null;
      }
    }
    return null;
  });

  useEffect(() => {
    const checkUser = () => {
      const userData = localStorage.getItem("userData");
      const token = localStorage.getItem("userToken");
      if (userData && token) {
        try {
          setUser(JSON.parse(userData));
        } catch {
          setUser(null);
        }
      } else {
        setUser(null);
      }
    };

    window.addEventListener("user-state-changed", checkUser);
    window.addEventListener("storage", checkUser);

    return () => {
      window.removeEventListener("user-state-changed", checkUser);
      window.removeEventListener("storage", checkUser);
    };
  }, []);

  const { data: allSpots = [] } = useQuery<Spot[]>({
    queryKey: ["/api/spots"],
  });

  if (!user) {
    return (
      <div className="pb-20">
        <div className="p-4 flex flex-col items-center justify-center min-h-[60vh] space-y-6">
          <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center">
            <User className="h-10 w-10 text-muted-foreground" />
          </div>
          <div className="text-center space-y-2">
            <h1 className="text-xl font-bold">マイページ</h1>
            <p className="text-muted-foreground">
              ログインすると、お気に入りのスポットや訪問履歴を保存できます
            </p>
          </div>
          <Button 
            onClick={() => setLocation("/login")}
            className="gap-2"
            data-testid="button-login-prompt"
          >
            <LogIn className="h-4 w-4" />
            ログイン / 新規登録
          </Button>
        </div>
      </div>
    );
  }

  const savedSpots: Spot[] = [];
  const visitedSpots: Spot[] = [];

  const stats = {
    visited: 0,
    saved: 0,
    photos: 0,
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
              <AvatarImage src={user.avatarUrl || undefined} />
              <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                {(user.displayName || user.username).charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-xl font-bold">{user.displayName || user.username}</h1>
              <p className="text-sm text-muted-foreground">@{user.username}</p>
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
          <p className="text-sm text-muted-foreground">まだ好みスタイルが設定されていません</p>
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
            {savedSpots.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {savedSpots.map((spot) => (
                  <SpotCard
                    key={spot.id}
                    spot={mapSpotToCard(spot)}
                    onClick={() => setSelectedSpot(mapSpotToCard(spot))}
                  />
                ))}
              </div>
            ) : (
              <Card className="p-8 text-center">
                <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">まだ保存したスポットはありません</p>
              </Card>
            )}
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
