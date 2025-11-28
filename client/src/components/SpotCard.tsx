import { Card } from "@/components/ui/card";
import { AestheticTag, type AestheticType } from "./AestheticTag";
import { MapPin, Heart, Star } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export interface Spot {
  id: string;
  name: string;
  nameEn?: string;
  image: string;
  location: string;
  aesthetics: AestheticType[];
  rating: number;
  instagramScore: number;
  isNew?: boolean;
}

interface SpotCardProps {
  spot: Spot;
  onClick?: () => void;
  rank?: number;
}

export function SpotCard({ spot, onClick, rank }: SpotCardProps) {
  const [liked, setLiked] = useState(false);

  return (
    <Card
      className="group overflow-visible cursor-pointer hover-elevate border-card-border"
      onClick={onClick}
      data-testid={`card-spot-${spot.id}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-t-md">
        <img
          src={spot.image}
          alt={spot.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        
        {rank && (
          <div className="absolute top-3 left-3 bg-primary text-primary-foreground text-sm font-bold px-2.5 py-1 rounded-md">
            #{rank}
          </div>
        )}
        
        {spot.isNew && (
          <div className="absolute top-3 right-12 bg-green-500 text-white text-xs font-medium px-2 py-1 rounded-md">
            NEW
          </div>
        )}
        
        <button
          className={cn(
            "absolute top-3 right-3 p-2 rounded-full bg-white/20 backdrop-blur-sm transition-colors",
            liked ? "text-red-500" : "text-white"
          )}
          onClick={(e) => {
            e.stopPropagation();
            setLiked(!liked);
          }}
          data-testid={`button-like-${spot.id}`}
        >
          <Heart className={cn("h-5 w-5", liked && "fill-current")} />
        </button>
        
        <div className="absolute bottom-3 left-3 right-3">
          <h3 className="text-white font-semibold text-lg leading-tight">{spot.name}</h3>
          {spot.nameEn && (
            <p className="text-white/80 text-sm">{spot.nameEn}</p>
          )}
        </div>
      </div>
      
      <div className="p-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 text-muted-foreground text-sm">
            <MapPin className="h-3.5 w-3.5" />
            <span className="truncate">{spot.location}</span>
          </div>
          <div className="flex items-center gap-2 text-sm shrink-0">
            <div className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
              <span>{spot.rating.toFixed(1)}</span>
            </div>
            <div className="flex items-center gap-1 text-primary">
              <span className="text-xs">映え</span>
              <span className="font-medium">{spot.instagramScore}</span>
            </div>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-1.5">
          {spot.aesthetics.slice(0, 3).map((aesthetic) => (
            <AestheticTag key={aesthetic} type={aesthetic} size="sm" />
          ))}
        </div>
      </div>
    </Card>
  );
}
