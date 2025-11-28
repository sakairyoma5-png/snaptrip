import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { AestheticTag, type AestheticType } from "./AestheticTag";
import { Search, MapPin, SlidersHorizontal, X } from "lucide-react";

const allAesthetics: AestheticType[] = [
  "korean", "moody", "bright", "minimal", "botanical", "industrial", "vintage", "pastel", "zen"
];

interface FilterBarProps {
  onSearch?: (query: string) => void;
  onFilterChange?: (filters: AestheticType[]) => void;
  onLocationClick?: () => void;
}

export function FilterBar({ onSearch, onFilterChange, onLocationClick }: FilterBarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilters, setSelectedFilters] = useState<AestheticType[]>([]);

  const toggleFilter = (filter: AestheticType) => {
    const newFilters = selectedFilters.includes(filter)
      ? selectedFilters.filter((f) => f !== filter)
      : [...selectedFilters, filter];
    setSelectedFilters(newFilters);
    onFilterChange?.(newFilters);
  };

  const clearFilters = () => {
    setSelectedFilters([]);
    onFilterChange?.([]);
  };

  return (
    <div className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm border-b">
      <div className="p-4 space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="カフェ・スポットを検索..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                onSearch?.(e.target.value);
              }}
              className="pl-10 rounded-full"
              data-testid="input-search"
            />
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={onLocationClick}
            data-testid="button-location"
          >
            <MapPin className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            data-testid="button-filters"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </Button>
        </div>

        <ScrollArea className="w-full">
          <div className="flex gap-2 pb-2">
            {selectedFilters.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="shrink-0 text-muted-foreground"
                data-testid="button-clear-filters"
              >
                <X className="h-3 w-3 mr-1" />
                クリア
              </Button>
            )}
            {allAesthetics.map((aesthetic) => (
              <div
                key={aesthetic}
                onClick={() => toggleFilter(aesthetic)}
                className="cursor-pointer"
              >
                <AestheticTag
                  type={aesthetic}
                  selected={selectedFilters.includes(aesthetic)}
                />
              </div>
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </div>
    </div>
  );
}
