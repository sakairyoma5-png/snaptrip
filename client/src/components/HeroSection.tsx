import { Button } from "@/components/ui/button";
import { Camera, Sparkles, ArrowRight } from "lucide-react";

interface HeroSectionProps {
  backgroundImage: string;
  onUploadClick?: () => void;
  onExploreClick?: () => void;
}

export function HeroSection({ backgroundImage, onUploadClick, onExploreClick }: HeroSectionProps) {
  return (
    <div className="relative h-[60vh] min-h-[400px] overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${backgroundImage})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/50 to-black/70" />
      
      <div className="relative h-full flex flex-col items-center justify-center text-center text-white px-4">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="h-6 w-6" />
          <span className="text-sm font-medium tracking-wide uppercase">AI-Powered Discovery</span>
        </div>
        
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 max-w-3xl">
          写真であなたの
          <span className="text-primary"> 好み </span>
          を見つける
        </h1>
        
        <p className="text-lg md:text-xl text-white/80 mb-8 max-w-xl">
          写真をアップロードするだけで、AIがあなたにぴったりの
          カフェ・旅行スポットを提案します
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <Button
            size="lg"
            onClick={onUploadClick}
            className="rounded-full px-8 bg-primary hover:bg-primary/90"
            data-testid="button-hero-upload"
          >
            <Camera className="h-5 w-5 mr-2" />
            写真をアップロード
          </Button>
          
          <Button
            size="lg"
            variant="outline"
            onClick={onExploreClick}
            className="rounded-full px-8 border-white/30 bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 hover:text-white"
            data-testid="button-hero-explore"
          >
            スポットを探す
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
}
