import { Card } from "@/components/ui/card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Star, TrendingUp, Flame, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface MenuItem {
  id: string;
  name: string;
  cafeName: string;
  image: string;
  price: number;
  category: "drink" | "dessert" | "food";
  isNew?: boolean;
  isTrending?: boolean;
}

interface MenuRankingSectionProps {
  title: string;
  items: MenuItem[];
  onItemClick?: (item: MenuItem) => void;
}

const categoryLabels = {
  drink: "ドリンク",
  dessert: "スイーツ",
  food: "フード",
};

const categoryColors = {
  drink: "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300",
  dessert: "bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300",
  food: "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300",
};

export function MenuRankingSection({ title, items, onItemClick }: MenuRankingSectionProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 px-4">
        <Flame className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold">{title}</h2>
      </div>
      
      <ScrollArea className="w-full">
        <div className="flex gap-3 px-4 pb-4">
          {items.map((item, index) => (
            <Card
              key={item.id}
              className="shrink-0 w-[160px] overflow-visible hover-elevate cursor-pointer border-card-border"
              onClick={() => onItemClick?.(item)}
              data-testid={`card-menu-${item.id}`}
            >
              <div className="relative aspect-square overflow-hidden rounded-t-md">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                
                <div
                  className={cn(
                    "absolute top-2 left-2 text-white font-bold text-sm px-2 py-0.5 rounded",
                    index === 0 && "bg-yellow-500",
                    index === 1 && "bg-gray-400",
                    index === 2 && "bg-amber-600",
                    index > 2 && "bg-black/50"
                  )}
                >
                  #{index + 1}
                </div>

                <div className="absolute top-2 right-2 flex gap-1">
                  {item.isNew && (
                    <Badge className="bg-green-500 text-white text-xs px-1.5 py-0.5 border-0">
                      <Sparkles className="h-3 w-3 mr-0.5" />
                      NEW
                    </Badge>
                  )}
                  {item.isTrending && (
                    <Badge className="bg-red-500 text-white text-xs px-1.5 py-0.5 border-0">
                      <TrendingUp className="h-3 w-3" />
                    </Badge>
                  )}
                </div>
              </div>
              
              <div className="p-2.5 space-y-1.5">
                <h3 className="font-medium text-sm truncate">{item.name}</h3>
                <p className="text-xs text-muted-foreground truncate">{item.cafeName}</p>
                <div className="flex items-center justify-between gap-1">
                  <Badge 
                    variant="secondary" 
                    className={cn("text-xs px-1.5 py-0 border-0", categoryColors[item.category])}
                  >
                    {categoryLabels[item.category]}
                  </Badge>
                  <span className="text-sm font-semibold">¥{item.price.toLocaleString()}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}
