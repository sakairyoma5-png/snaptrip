import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MapPin, Star, Heart, Share2, Navigation, Clock, Camera, Store } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Menu, Spot } from "@shared/schema";
import { getMenuImage, getSpotImage } from "@/lib/api";
import { AestheticTagList, type AestheticType } from "./AestheticTag";

interface MenuDetailModalProps {
  menu: Menu | null;
  spot: Spot | null;
  open: boolean;
  onClose: () => void;
  onSpotClick?: (spot: Spot) => void;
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

export function MenuDetailModal({ menu, spot, open, onClose, onSpotClick }: MenuDetailModalProps) {
  const [liked, setLiked] = useState(false);

  if (!menu) return null;

  const menuImage = getMenuImage(menu.imageUrl);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg p-0 gap-0 max-h-[90vh] overflow-hidden">
        <div className="relative aspect-square overflow-hidden">
          <img
            src={menuImage}
            alt={menu.name}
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
              onClick={() => setLiked(!liked)}
              data-testid="button-menu-like"
            >
              <Heart className={cn("h-5 w-5", liked && "fill-current")} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full bg-white/20 backdrop-blur-sm text-white"
              data-testid="button-menu-share"
            >
              <Share2 className="h-5 w-5" />
            </Button>
          </div>

          <div className="absolute bottom-4 left-4 right-4">
            <div className="flex items-center gap-2 mb-1">
              {menu.isNew && (
                <Badge className="bg-green-500 text-white text-xs border-0">NEW</Badge>
              )}
              {menu.isTrending && (
                <Badge className="bg-red-500 text-white text-xs border-0">人気</Badge>
              )}
            </div>
            <h2 className="text-2xl font-bold text-white">{menu.name}</h2>
          </div>
        </div>

        <ScrollArea className="max-h-[50vh]">
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <Badge 
                variant="secondary" 
                className={cn("text-sm px-2 py-1 border-0", categoryColors[menu.category] || categoryColors.food)}
              >
                {categoryLabels[menu.category] || menu.category}
              </Badge>
              <span className="text-2xl font-bold text-primary">¥{menu.price.toLocaleString()}</span>
            </div>

            {menu.description && (
              <p className="text-sm text-muted-foreground">{menu.description}</p>
            )}

            {spot && (
              <div 
                className="p-3 rounded-lg bg-muted/50 hover-elevate cursor-pointer"
                onClick={() => onSpotClick?.(spot)}
                data-testid="button-view-spot"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Store className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium text-muted-foreground">この店舗で提供</span>
                </div>
                <div className="flex gap-3">
                  <img
                    src={getSpotImage(spot)}
                    alt={spot.name}
                    className="w-16 h-16 rounded-md object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold truncate">{spot.name}</h4>
                    {spot.nameEn && (
                      <p className="text-xs text-muted-foreground truncate">{spot.nameEn}</p>
                    )}
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex items-center gap-1 text-sm">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        <span>{spot.rating?.toFixed(1) || "N/A"}</span>
                      </div>
                      <Badge variant="secondary" className="text-xs bg-primary/10 text-primary border-0">
                        <Camera className="h-3 w-3 mr-0.5" />
                        {spot.instagramScore || 0}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      <span className="truncate">{spot.location}</span>
                    </div>
                  </div>
                </div>
                {spot.aesthetics && spot.aesthetics.length > 0 && (
                  <div className="mt-2">
                    <AestheticTagList tags={spot.aesthetics.slice(0, 3) as AestheticType[]} size="sm" />
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <Button className="flex-1" onClick={onClose} data-testid="button-menu-close">
                閉じる
              </Button>
              <Button variant="outline" className="flex-1" data-testid="button-menu-save">
                <Heart className="h-4 w-4 mr-2" />
                保存
              </Button>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
