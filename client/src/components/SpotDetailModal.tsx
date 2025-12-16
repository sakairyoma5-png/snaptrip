import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AestheticTagList, type AestheticType } from "./AestheticTag";
import { MapPin, Star, Heart, Share2, Clock, Camera, UtensilsCrossed, CheckCircle, Navigation } from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import type { Menu } from "@shared/schema";
import { getMenuImage } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useQuery, useMutation } from "@tanstack/react-query";

interface SpotDetail {
  id: string;
  name: string;
  nameEn?: string;
  images: string[];
  location: string;
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  aesthetics: AestheticType[];
  rating: number;
  instagramScore: number;
  description: string;
  hours: string;
  features: string[];
}

function getGoogleMapsDirectionsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

interface SpotDetailModalProps {
  spot: SpotDetail | null;
  menus?: Menu[];
  open: boolean;
  onClose: () => void;
  onMenuClick?: (menu: Menu) => void;
  trackingContext?: {
    source?: string;
    searchQuery?: string;
    aestheticFilter?: string[];
  };
}

const categoryLabels: Record<string, string> = {
  drink: "ドリンク",
  dessert: "スイーツ",
  food: "フード",
};

const categoryColors: Record<string, string> = {
  drink: "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300",
  dessert: "bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300",
  food: "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300",
};

function getUserId(): string | null {
  const userData = localStorage.getItem("userData");
  if (userData) {
    try {
      return JSON.parse(userData).id;
    } catch {
      return null;
    }
  }
  return null;
}

export function SpotDetailModal({ spot, menus = [], open, onClose, onMenuClick, trackingContext }: SpotDetailModalProps) {
  const [activeImage, setActiveImage] = useState(0);
  const { toast } = useToast();
  const userId = getUserId();

  useEffect(() => {
    if (open && spot?.id) {
      fetch("/api/analytics/spot-view", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          spotId: spot.id,
          userId: userId || null,
          source: trackingContext?.source || "direct",
          searchQuery: trackingContext?.searchQuery || null,
          aestheticFilter: trackingContext?.aestheticFilter || null,
        }),
      }).catch(console.error);
    }
  }, [open, spot?.id, userId, trackingContext?.source, trackingContext?.searchQuery, trackingContext?.aestheticFilter?.join(',')]);

  const { data: savedStatus } = useQuery<{ saved: boolean }>({
    queryKey: ["/api/users", userId, "saved", spot?.id],
    enabled: !!userId && !!spot && open,
  });

  const { data: visitedSpots = [] } = useQuery<{ id: string }[]>({
    queryKey: ["/api/users", userId, "visited"],
    enabled: !!userId && open,
  });

  const liked = savedStatus?.saved ?? false;
  const visited = spot ? visitedSpots.some(v => v.id === spot.id) : false;

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!userId || !spot) throw new Error("Not logged in or no spot");
      if (liked) {
        await apiRequest("DELETE", `/api/users/${userId}/saved/${spot.id}`);
      } else {
        await apiRequest("POST", `/api/users/${userId}/saved`, { spotId: spot.id });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", userId, "saved"] });
      toast({ title: liked ? "保存を解除しました" : "スポットを保存しました" });
    },
    onError: () => {
      toast({ title: "エラーが発生しました", variant: "destructive" });
    },
  });

  const visitMutation = useMutation({
    mutationFn: async () => {
      if (!userId || !spot) throw new Error("Not logged in or no spot");
      await apiRequest("POST", `/api/users/${userId}/visited`, { spotId: spot.id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", userId, "visited"] });
      toast({ title: "訪問履歴に追加しました" });
    },
    onError: () => {
      toast({ title: "エラーが発生しました", variant: "destructive" });
    },
  });

  const handleLike = () => {
    if (!userId) {
      toast({
        title: "ログインが必要です",
        description: "スポットを保存するにはログインしてください",
        variant: "destructive",
      });
      return;
    }
    saveMutation.mutate();
  };

  const handleVisited = () => {
    if (!userId) {
      toast({
        title: "ログインが必要です",
        description: "訪問履歴を記録するにはログインしてください",
        variant: "destructive",
      });
      return;
    }
    visitMutation.mutate();
  };

  if (!spot) return null;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg p-0 gap-0 max-h-[90vh] overflow-hidden">
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={spot.images[activeImage]}
            alt={spot.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          
          <div className="absolute top-4 right-4 flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "rounded-full bg-white/20 backdrop-blur-sm",
                liked ? "text-red-500" : "text-white"
              )}
              onClick={handleLike}
              disabled={saveMutation.isPending}
              data-testid="button-detail-like"
            >
              <Heart className={cn("h-5 w-5", liked && "fill-current")} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full bg-white/20 backdrop-blur-sm text-white"
              data-testid="button-detail-share"
            >
              <Share2 className="h-5 w-5" />
            </Button>
          </div>

          <div className="absolute bottom-4 left-4 right-4">
            <h2 className="text-2xl font-bold text-white">{spot.name}</h2>
            {spot.nameEn && (
              <p className="text-white/80">{spot.nameEn}</p>
            )}
          </div>

          {spot.images.length > 1 && (
            <div className="absolute bottom-4 right-4 flex gap-1">
              {spot.images.map((_, i) => (
                <button
                  key={i}
                  className={cn(
                    "w-2 h-2 rounded-full transition-colors",
                    i === activeImage ? "bg-white" : "bg-white/50"
                  )}
                  onClick={() => setActiveImage(i)}
                />
              ))}
            </div>
          )}
        </div>

        <ScrollArea className="max-h-[50vh]">
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  <span className="font-semibold">{spot.rating.toFixed(1)}</span>
                </div>
                <Badge variant="secondary" className="bg-primary/10 text-primary">
                  <Camera className="h-3 w-3 mr-1" />
                  映え {spot.instagramScore}
                </Badge>
              </div>
              <AestheticTagList tags={spot.aesthetics.slice(0, 3)} size="sm" />
            </div>

            <div className="space-y-2">
              <div className="flex items-start gap-2 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                <div className="flex-1">
                  <p>{spot.location}</p>
                  <p className="text-muted-foreground">{spot.address}</p>
                </div>
                {spot.latitude && spot.longitude && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="shrink-0"
                    asChild
                  >
                    <a 
                      href={getGoogleMapsDirectionsUrl(spot.latitude, spot.longitude)}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="button-directions"
                    >
                      <Navigation className="h-4 w-4 mr-1" />
                      案内
                    </a>
                  </Button>
                )}
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
                <p>{spot.hours}</p>
              </div>
            </div>

            <p className="text-sm text-muted-foreground">{spot.description}</p>

            <div className="flex flex-wrap gap-2">
              {spot.features.map((feature) => (
                <Badge key={feature} variant="outline" className="text-xs">
                  {feature}
                </Badge>
              ))}
            </div>

            {menus.length > 0 && (
              <div className="space-y-2 pt-2">
                <div className="flex items-center gap-2">
                  <UtensilsCrossed className="h-4 w-4 text-primary" />
                  <span className="font-medium">メニュー ({menus.length})</span>
                </div>
                <div className="space-y-2">
                  {menus.map((menu) => (
                    <div 
                      key={menu.id}
                      className="flex gap-3 p-2 rounded-lg bg-muted/50 hover-elevate cursor-pointer"
                      onClick={() => {
                        fetch("/api/analytics/menu-view", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            menuId: menu.id,
                            spotId: spot.id,
                            userId: userId || null,
                            source: trackingContext?.source || "spot_detail",
                          }),
                        }).catch(console.error);
                        onMenuClick?.(menu);
                      }}
                      data-testid={`button-menu-${menu.id}`}
                    >
                      <img
                        src={getMenuImage(menu.imageUrl)}
                        alt={menu.name}
                        className="w-14 h-14 rounded-md object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium text-sm truncate">{menu.name}</h4>
                          {menu.isNew && (
                            <Badge className="bg-green-500 text-white text-xs px-1 py-0 border-0">NEW</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{menu.description}</p>
                        <div className="flex items-center justify-between mt-1">
                          <Badge 
                            variant="secondary" 
                            className={cn("text-xs px-1.5 py-0 border-0", categoryColors[menu.category] || categoryColors.food)}
                          >
                            {categoryLabels[menu.category] || menu.category}
                          </Badge>
                          <span className="text-sm font-semibold">¥{menu.price.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <Button 
                variant={liked ? "default" : "outline"} 
                className="flex-1" 
                onClick={handleLike}
                disabled={saveMutation.isPending}
                data-testid="button-save"
              >
                <Heart className={cn("h-4 w-4 mr-2", liked && "fill-current")} />
                {liked ? "保存済み" : "保存"}
              </Button>
              <Button 
                variant={visited ? "default" : "outline"} 
                className="flex-1" 
                onClick={handleVisited}
                disabled={visitMutation.isPending || visited}
                data-testid="button-visited"
              >
                <CheckCircle className={cn("h-4 w-4 mr-2", visited && "fill-current")} />
                {visited ? "訪問済み" : "訪問した"}
              </Button>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
