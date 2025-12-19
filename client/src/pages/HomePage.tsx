import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { HeroSection } from "@/components/HeroSection";
import { RankingSection } from "@/components/RankingSection";
import { MenuRankingSection } from "@/components/MenuRankingSection";
import { UploadModal } from "@/components/UploadModal";
import { SpotDetailModal } from "@/components/SpotDetailModal";
import { MenuDetailModal } from "@/components/MenuDetailModal";
import type { Spot as SpotType } from "@/components/SpotCard";
import type { AestheticType } from "@/components/AestheticTag";
import { api, getSpotImage, getMenuImage } from "@/lib/api";
import type { Spot, Menu, FeaturedCollection, Event } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CalendarDays, Sparkles, Users, Heart, MapPin } from "lucide-react";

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

type EventWithSpot = Event & { spotName: string };

export function HomePage() {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedSpot, setSelectedSpot] = useState<SpotType | null>(null);
  const [selectedMenu, setSelectedMenu] = useState<Menu | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<EventWithSpot | null>(null);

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

  const { data: activeFeatures = [] } = useQuery<(FeaturedCollection & { spotCount: number })[]>({
    queryKey: ["/api/features"],
    queryFn: async () => {
      const res = await fetch("/api/features");
      if (!res.ok) throw new Error("Failed to fetch features");
      return res.json();
    },
  });

  const { data: upcomingEvents = [] } = useQuery<(Event & { spotName: string })[]>({
    queryKey: ["/api/events"],
    queryFn: async () => {
      const res = await fetch("/api/events");
      if (!res.ok) throw new Error("Failed to fetch events");
      return res.json();
    },
  });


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
        {activeFeatures.length > 0 && (
          <div className="px-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-bold">特集</h2>
              </div>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 scrollbar-hide">
              {activeFeatures.map((feature) => (
                <Link key={feature.id} href={`/feature/${feature.id}`}>
                  <Card className="hover-elevate min-w-[280px] max-w-[280px] cursor-pointer overflow-hidden" data-testid={`card-feature-${feature.id}`}>
                    <div className="relative h-40">
                      <img
                        src={feature.imageUrl}
                        alt={feature.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      <div className="absolute bottom-3 left-3 right-3">
                        <p className="text-white font-bold text-lg">{feature.title}</p>
                        <p className="text-white/80 text-sm">{feature.spotCount}店舗</p>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}

        {upcomingEvents.length > 0 && (
          <div className="px-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-bold">イベント</h2>
              </div>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 scrollbar-hide">
              {upcomingEvents.map((event) => {
                const templateType = (event as any).templateType || "seasonal";
                const templateInfo = {
                  seasonal: { label: "限定メニュー", icon: Sparkles, color: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300" },
                  workshop: { label: "ワークショップ", icon: Users, color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300" },
                  collaboration: { label: "コラボ", icon: Heart, color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300" },
                }[templateType] || { label: "イベント", icon: CalendarDays, color: "bg-gray-100 text-gray-700" };
                const Icon = templateInfo.icon;
                
                return (
                  <Card 
                    key={event.id} 
                    className="hover-elevate min-w-[280px] max-w-[280px] overflow-hidden cursor-pointer" 
                    onClick={() => setSelectedEvent(event)}
                    data-testid={`card-event-${event.id}`}
                  >
                    <div className="relative h-32">
                      <img
                        src={event.imageUrl}
                        alt={event.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 left-2">
                        <Badge className={`gap-1 ${templateInfo.color} border-0`}>
                          <Icon className="h-3 w-3" />
                          {templateInfo.label}
                        </Badge>
                      </div>
                    </div>
                    <CardContent className="py-3">
                      <p className="font-medium line-clamp-1">{event.title}</p>
                      <p className="text-sm text-muted-foreground">{event.spotName}</p>
                      {event.eventDate && (
                        <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                          <CalendarDays className="h-3 w-3" />
                          <span>
                            {new Date(event.eventDate).toLocaleDateString("ja-JP", { month: "short", day: "numeric" })}
                            {event.endDate && ` - ${new Date(event.endDate).toLocaleDateString("ja-JP", { month: "short", day: "numeric" })}`}
                          </span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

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

      <UploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onAnalysisComplete={(result) => {
          console.log("Analysis complete:", result);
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

      <Dialog open={!!selectedEvent} onOpenChange={(open) => !open && setSelectedEvent(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] p-0 overflow-hidden [&>button]:bg-white [&>button]:rounded-md [&>button]:shadow-md [&>button]:w-8 [&>button]:h-8 [&>button]:top-3 [&>button]:right-3 [&>button]:flex [&>button]:items-center [&>button]:justify-center">
          {selectedEvent && (() => {
            const templateType = (selectedEvent as any).templateType || "seasonal";
            const templateInfo = {
              seasonal: { label: "限定メニュー", icon: Sparkles, color: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300" },
              workshop: { label: "ワークショップ", icon: Users, color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300" },
              collaboration: { label: "コラボ", icon: Heart, color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300" },
            }[templateType] || { label: "イベント", icon: CalendarDays, color: "bg-gray-100 text-gray-700" };
            const Icon = templateInfo.icon;
            const menuItems = selectedEvent.menuItems ? JSON.parse(selectedEvent.menuItems as string) : [];
            
            return (
              <ScrollArea className="max-h-[90vh]">
                <div className="relative">
                  <img 
                    src={selectedEvent.imageUrl} 
                    alt={selectedEvent.title}
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute top-3 left-3">
                    <Badge className={`gap-1 ${templateInfo.color} border-0`}>
                      <Icon className="h-3 w-3" />
                      {templateInfo.label}
                    </Badge>
                  </div>
                </div>
                
                <div className="p-4 space-y-4">
                  <div>
                    <h2 className="text-xl font-bold">{selectedEvent.title}</h2>
                    {selectedEvent.subtitle && (
                      <p className="text-muted-foreground">{selectedEvent.subtitle}</p>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>{selectedEvent.spotName}</span>
                  </div>
                  
                  {selectedEvent.eventDate && (
                    <div className="flex items-center gap-2 text-sm">
                      <CalendarDays className="h-4 w-4 text-muted-foreground" />
                      <span>
                        {new Date(selectedEvent.eventDate).toLocaleDateString("ja-JP", { year: "numeric", month: "long", day: "numeric" })}
                        {selectedEvent.endDate && selectedEvent.eventDate !== selectedEvent.endDate && 
                          ` 〜 ${new Date(selectedEvent.endDate).toLocaleDateString("ja-JP", { month: "long", day: "numeric" })}`}
                      </span>
                    </div>
                  )}
                  
                  <p className="text-sm leading-relaxed">{selectedEvent.description}</p>
                  
                  {menuItems.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="font-medium text-sm">メニュー</h3>
                      <div className="space-y-2">
                        {menuItems.map((item: any, i: number) => (
                          <div key={i} className="flex justify-between items-start p-2 rounded-md bg-muted/50">
                            <div>
                              <p className="font-medium text-sm">{item.name}</p>
                              {item.description && (
                                <p className="text-xs text-muted-foreground">{item.description}</p>
                              )}
                            </div>
                            <span className="text-sm font-medium">¥{item.price?.toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {templateType === "seasonal" && (selectedEvent.recommendedWay || selectedEvent.specialFeatures) && (
                    <div className="space-y-3">
                      {selectedEvent.recommendedWay && (
                        <div className="p-3 rounded-md border">
                          <p className="text-xs text-muted-foreground mb-1">おすすめの飲み方</p>
                          <p className="text-sm">{selectedEvent.recommendedWay}</p>
                        </div>
                      )}
                      {selectedEvent.specialFeatures && (
                        <div className="p-3 rounded-md border">
                          <p className="text-xs text-muted-foreground mb-1">こだわりポイント</p>
                          <p className="text-sm">{selectedEvent.specialFeatures}</p>
                        </div>
                      )}
                    </div>
                  )}
                  
                  {selectedEvent.entryFee && (
                    <div className="p-3 rounded-md bg-muted/50">
                      <p className="text-xs text-muted-foreground">参加費</p>
                      <p className="font-medium">{selectedEvent.entryFee}</p>
                    </div>
                  )}
                  
                  {templateType === "workshop" && (
                    <>
                      {(selectedEvent.capacity || selectedEvent.bookingMethod) && (
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          {selectedEvent.capacity && (
                            <div className="p-3 rounded-md bg-muted/50">
                              <p className="text-xs text-muted-foreground">定員</p>
                              <p className="font-medium">{selectedEvent.capacity}名</p>
                            </div>
                          )}
                          {selectedEvent.bookingMethod && (
                            <div className="p-3 rounded-md bg-muted/50">
                              <p className="text-xs text-muted-foreground">予約方法</p>
                              <p className="font-medium text-sm">{selectedEvent.bookingMethod}</p>
                            </div>
                          )}
                        </div>
                      )}
                      {selectedEvent.instructorName && (
                        <div className="p-3 rounded-md border">
                          <p className="text-xs text-muted-foreground mb-1">講師</p>
                          <p className="font-medium">{selectedEvent.instructorName}</p>
                          {selectedEvent.instructorBio && (
                            <p className="text-sm text-muted-foreground mt-1">{selectedEvent.instructorBio}</p>
                          )}
                        </div>
                      )}
                    </>
                  )}
                  
                  {templateType === "collaboration" && selectedEvent.partnerName && (
                    <div className="p-3 rounded-md border">
                      <p className="text-xs text-muted-foreground mb-1">コラボパートナー</p>
                      <p className="font-medium">{selectedEvent.partnerName}</p>
                      {selectedEvent.partnerDescription && (
                        <p className="text-sm text-muted-foreground mt-1">{selectedEvent.partnerDescription}</p>
                      )}
                    </div>
                  )}
                  
                  {selectedEvent.galleryImages && selectedEvent.galleryImages.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="font-medium text-sm">ギャラリー</h3>
                      <div className="grid grid-cols-3 gap-2">
                        {selectedEvent.galleryImages.map((img, i) => (
                          <img 
                            key={i} 
                            src={img} 
                            alt={`Gallery ${i + 1}`}
                            className="w-full aspect-square object-cover rounded-md"
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}
