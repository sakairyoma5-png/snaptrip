import { Card } from "@/components/ui/card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { AestheticTag, type AestheticType } from "./AestheticTag";
import { Star, TrendingUp, Sparkles, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface RankingItem {
  id: string;
  name: string;
  image: string;
  location: string;
  score: number;
  aesthetics: AestheticType[];
}

interface RankingSectionProps {
  title: string;
  icon?: "trending" | "sparkles" | "clock" | "star";
  items: RankingItem[];
  onItemClick?: (item: RankingItem) => void;
}

const iconMap = {
  trending: TrendingUp,
  sparkles: Sparkles,
  clock: Clock,
  star: Star,
};

export function RankingSection({ title, icon = "trending", items, onItemClick }: RankingSectionProps) {
  const Icon = iconMap[icon];

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 px-4">
        <Icon className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold">{title}</h2>
      </div>
      
      <ScrollArea className="w-full">
        <div className="flex gap-3 px-4 pb-4">
          {items.map((item, index) => (
            <Card
              key={item.id}
              className="shrink-0 w-[200px] overflow-visible hover-elevate cursor-pointer border-card-border"
              onClick={() => onItemClick?.(item)}
              data-testid={`card-ranking-${item.id}`}
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-t-md">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div
                  className={cn(
                    "absolute top-2 left-2 text-white font-bold text-lg px-2 py-0.5 rounded",
                    index === 0 && "bg-yellow-500",
                    index === 1 && "bg-gray-400",
                    index === 2 && "bg-amber-600",
                    index > 2 && "bg-black/50"
                  )}
                >
                  #{index + 1}
                </div>
                <div className="absolute bottom-2 right-2 bg-primary text-primary-foreground text-xs font-medium px-2 py-1 rounded-full flex items-center gap-1">
                  <Star className="h-3 w-3 fill-current" />
                  {item.score}
                </div>
              </div>
              <div className="p-3 space-y-2">
                <h3 className="font-medium text-sm truncate">{item.name}</h3>
                <p className="text-xs text-muted-foreground truncate">{item.location}</p>
                <div className="flex gap-1">
                  {item.aesthetics.slice(0, 2).map((a) => (
                    <AestheticTag key={a} type={a} size="sm" />
                  ))}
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
