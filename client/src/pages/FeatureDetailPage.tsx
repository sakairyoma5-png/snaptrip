import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { SpotGrid } from "@/components/SpotGrid";
import { SpotDetailModal } from "@/components/SpotDetailModal";
import type { Spot as SpotType } from "@/components/SpotCard";
import type { AestheticType } from "@/components/AestheticTag";
import type { Spot, Menu, FeaturedCollection } from "@shared/schema";
import { getSpotImage } from "@/lib/api";
import { useState } from "react";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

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

export function FeatureDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [selectedSpot, setSelectedSpot] = useState<SpotType | null>(null);

  const { data: feature, isLoading: featureLoading } = useQuery<FeaturedCollection & { spots: Spot[] }>({
    queryKey: ["/api/features", id],
    queryFn: async () => {
      const res = await fetch(`/api/features/${id}`);
      if (!res.ok) throw new Error("Failed to fetch feature");
      return res.json();
    },
    enabled: !!id,
  });

  const { data: allMenus = [] } = useQuery<Menu[]>({
    queryKey: ["/api/menus"],
  });

  const getFullSpotData = () => {
    if (!selectedSpot || !feature) return null;
    const fullSpot = feature.spots.find((s: Spot) => s.id === selectedSpot.id);
    return {
      ...selectedSpot,
      images: [selectedSpot.image, koreanCafe],
      address: fullSpot?.address || "東京都" + selectedSpot.location + "3-21-5",
      latitude: fullSpot?.latitude,
      longitude: fullSpot?.longitude,
      description: fullSpot?.description || 
        "こだわりの空間で、上質なコーヒーと季節のスイーツをお楽しみください。",
      hours: fullSpot?.hours || "10:00 - 20:00（月曜定休）",
      features: fullSpot?.features || ["Wi-Fi", "電源席"],
    };
  };

  const spotDetail = getFullSpotData();

  const getMenusForSpot = (spotId: string): Menu[] => {
    return allMenus.filter(m => m.spotId === spotId);
  };

  if (featureLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!feature) {
    return (
      <div className="p-4 text-center">
        <p className="text-muted-foreground">特集が見つかりません</p>
        <Link href="/">
          <Button variant="outline" className="mt-4">
            ホームに戻る
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-20">
      <div className="relative h-56">
        <img
          src={feature.imageUrl}
          alt={feature.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <div className="absolute top-4 left-4">
          <Link href="/">
            <Button variant="outline" size="icon" className="bg-background/80 backdrop-blur">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
        </div>
        <div className="absolute bottom-4 left-4 right-4">
          <div className="flex items-center gap-2 text-white/80 text-sm mb-1">
            <Sparkles className="h-4 w-4" />
            <span>特集</span>
          </div>
          <h1 className="text-2xl font-bold text-white">{feature.title}</h1>
          {feature.description && (
            <p className="text-white/80 mt-1">{feature.description}</p>
          )}
        </div>
      </div>

      <div className="p-4">
        <p className="text-muted-foreground mb-4">{feature.spots.length}店舗</p>
      </div>

      {feature.spots.length > 0 ? (
        <SpotGrid
          spots={feature.spots.map(mapSpotToCard)}
          loading={false}
          onSpotClick={(spot) => setSelectedSpot(spot)}
        />
      ) : (
        <div className="p-4 text-center text-muted-foreground">
          <p>この特集にはまだ店舗がありません</p>
        </div>
      )}

      <SpotDetailModal
        spot={spotDetail}
        menus={selectedSpot ? getMenusForSpot(selectedSpot.id) : []}
        open={!!selectedSpot}
        onClose={() => setSelectedSpot(null)}
        onMenuClick={() => {}}
      />
    </div>
  );
}
